import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { TabataConfiguration } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { ConfigurationEditor } from '@/features/configuration/configuration-editor';
import { PresetRepository } from '@/services/persistence/preset-repository';
import { useLocalization } from '@/localization/localization-context';

type PresetManagerProps = {
  repository: PresetRepository;
  generateId: () => string;
  showPageHeader?: boolean;
  onSelected?: () => void;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; presets: TabataConfiguration[]; selectedId: string };

async function loadPresetState(
  repository: PresetRepository,
): Promise<LoadState> {
  const [storedPresets, lastSelectedId] = await Promise.all([
    repository.list(),
    repository.getLastSelectedId(),
  ]);
  const classic =
    storedPresets.find(({ id }) => id === CLASSIC_CONFIGURATION.id) ??
    CLASSIC_CONFIGURATION;
  const presets = [
    { ...classic },
    ...storedPresets.filter(({ id }) => id !== CLASSIC_CONFIGURATION.id),
  ];
  const selectedId = presets.some(({ id }) => id === lastSelectedId)
    ? (lastSelectedId as string)
    : CLASSIC_CONFIGURATION.id;
  return { status: 'ready', presets, selectedId };
}

export function PresetManager({
  repository,
  generateId,
  showPageHeader = true,
  onSelected,
}: PresetManagerProps) {
  const { t } = useLocalization();
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [editing, setEditing] = useState<TabataConfiguration | null>(null);
  const [selectionError, setSelectionError] = useState(false);
  const selecting = useRef(false);

  const reload = async () => {
    try {
      setLoadState(await loadPresetState(repository));
    } catch {
      setLoadState({
        status: 'error',
        message: t('unableLoadPresets'),
      });
    }
  };

  useEffect(() => {
    let active = true;
    void loadPresetState(repository)
      .then((state) => {
        if (active) setLoadState(state);
      })
      .catch(() => {
        if (active) {
          setLoadState({
            status: 'error',
            message: t('unableLoadPresets'),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [repository, t]);

  const save = async (configuration: TabataConfiguration) => {
    try {
      await repository.save(configuration);
      setEditing(null);
      await reload();
    } catch {
      setLoadState({
        status: 'error',
        message: t('unableSavePreset'),
      });
    }
  };

  const select = async (id: string) => {
    if (selecting.current) return;
    selecting.current = true;
    setSelectionError(false);
    try {
      await repository.setLastSelectedId(id);
      if (onSelected) onSelected();
      else await reload();
    } catch {
      setSelectionError(true);
    } finally {
      selecting.current = false;
    }
  };

  const remove = async (preset: TabataConfiguration) => {
    try {
      await repository.remove(preset.id);
      await reload();
    } catch {
      setLoadState({
        status: 'error',
        message: t('unableDeletePreset'),
      });
    }
  };

  if (editing) {
    return (
      <View style={styles.screen}>
        <ConfigurationEditor
          key={editing.id}
          initialConfiguration={editing}
          onSubmit={(configuration) => void save(configuration)}
          submitLabel={t('savePreset')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => setEditing(null)}
          style={styles.cancelButton}
        >
          <Text style={styles.secondaryButtonLabel}>{t('cancelEditing')}</Text>
        </Pressable>
      </View>
    );
  }

  if (loadState.status === 'loading') {
    return (
      <View
        accessibilityLabel={t('loadingPresets')}
        accessibilityRole="progressbar"
        style={styles.center}
      >
        <Text style={styles.body}>{t('loadingPresets')}…</Text>
      </View>
    );
  }

  if (loadState.status === 'error') {
    return (
      <View accessibilityRole="alert" style={styles.center}>
        <Text style={styles.errorTitle}>{t('presetsUnavailable')}</Text>
        <Text style={styles.body}>{loadState.message}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void reload()}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>{t('tryAgain')}</Text>
        </Pressable>
      </View>
    );
  }

  const addPreset = () => {
    setEditing({
      ...loadState.presets[0],
      id: generateId(),
      name: t('newPreset'),
    });
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      testID="preset-list"
    >
      {selectionError ? (
        <Text accessibilityRole="alert" style={styles.body}>
          {t('unableSelectPreset')}
        </Text>
      ) : null}
      {showPageHeader ? (
        <View style={styles.headerRow}>
          <Text accessibilityRole="header" style={styles.title}>
            {t('presets')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={addPreset}
            style={styles.button}
          >
            <Text style={styles.buttonLabel}>{t('addPreset')}</Text>
          </Pressable>
        </View>
      ) : null}

      {loadState.presets.map((preset) => {
        const selected = preset.id === loadState.selectedId;
        const isClassic = preset.id === CLASSIC_CONFIGURATION.id;
        return (
          <Pressable
            accessibilityLabel={
              selected
                ? t('selectedPreset', { name: preset.name })
                : preset.name
            }
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={preset.id}
            onPress={() => void select(preset.id)}
            style={[styles.preset, selected && styles.selectedPreset]}
          >
            <Text style={styles.presetName}>{preset.name}</Text>
            <Text style={styles.details}>
              {t('presetSummary', {
                work: preset.workSeconds,
                rest: preset.restSeconds,
                rounds: preset.roundsPerSet,
                sets: preset.setCount,
              })}
            </Text>
            <View style={styles.actionRow}>
              <SmallButton
                label={t('editPreset', { name: preset.name })}
                onPress={() => setEditing({ ...preset })}
              />
              {!isClassic ? (
                <SmallButton
                  label={t('deletePreset', { name: preset.name })}
                  danger
                  onPress={() =>
                    Alert.alert(
                      t('deletePresetTitle', { name: preset.name }),
                      t('deletePresetBody'),
                      [
                        { text: t('cancel'), style: 'cancel' },
                        {
                          text: t('delete'),
                          style: 'destructive',
                          onPress: () => void remove(preset),
                        },
                      ],
                    )
                  }
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function SmallButton({
  label,
  onPress,
  danger = false,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.smallButton, danger && styles.dangerButton]}
    >
      <Text style={styles.secondaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 720,
    padding: spacing.lg,
    width: '100%',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  headerRow: { gap: spacing.md },
  title: { color: colors.text, fontSize: 32, fontWeight: '800' },
  body: { color: colors.textMuted, fontSize: 17 },
  errorTitle: { color: colors.text, fontSize: 24, fontWeight: '800' },
  preset: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  selectedPreset: {
    backgroundColor: colors.selectedSurface,
    borderColor: colors.work,
    borderWidth: 2,
  },
  presetName: { color: colors.text, fontSize: 22, fontWeight: '800' },
  details: { color: colors.textMuted, fontSize: 16 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.work,
    paddingHorizontal: spacing.md,
  },
  buttonLabel: { color: colors.text, fontSize: 18, fontWeight: '800' },
  smallButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  dangerButton: { borderColor: colors.danger },
  secondaryButtonLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
