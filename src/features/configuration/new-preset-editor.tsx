import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { TabataConfiguration } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { PresetRepository } from '@/services/persistence/preset-repository';

import { ConfigurationEditor } from './configuration-editor';

type NewPresetEditorProps = {
  repository: PresetRepository;
  generateId: () => string;
  onSaved: () => void;
};

type EditorState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; configuration: TabataConfiguration };

async function createDraft(
  repository: PresetRepository,
  generateId: () => string,
): Promise<TabataConfiguration> {
  const stored = await repository.list();
  const classic =
    stored.find(({ id }) => id === CLASSIC_CONFIGURATION.id) ??
    CLASSIC_CONFIGURATION;
  return { ...classic, id: generateId(), name: 'New preset' };
}

export function NewPresetEditor({
  repository,
  generateId,
  onSaved,
}: NewPresetEditorProps) {
  const [state, setState] = useState<EditorState>({ status: 'loading' });

  const load = async () => {
    try {
      setState({
        status: 'ready',
        configuration: await createDraft(repository, generateId),
      });
    } catch (error) {
      setState({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to create preset',
      });
    }
  };

  useEffect(() => {
    let active = true;
    void createDraft(repository, generateId)
      .then((configuration) => {
        if (active) setState({ status: 'ready', configuration });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message:
              error instanceof Error
                ? error.message
                : 'Unable to create preset',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [generateId, repository]);

  const save = async (configuration: TabataConfiguration) => {
    try {
      await repository.save(configuration);
      await repository.setLastSelectedId(configuration.id);
      onSaved();
    } catch (error) {
      setState({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to save preset',
      });
    }
  };

  if (state.status === 'loading') {
    return (
      <View
        accessibilityLabel="Preparing configuration editor"
        accessibilityRole="progressbar"
        style={styles.center}
      >
        <Text style={styles.body}>Preparing editor…</Text>
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View accessibilityRole="alert" style={styles.center}>
        <Text style={styles.title}>Configuration unavailable</Text>
        <Text style={styles.body}>{state.message}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void load()}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ConfigurationEditor
      initialConfiguration={state.configuration}
      onSubmit={(configuration) => void save(configuration)}
      submitLabel="Save preset"
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  body: { color: colors.textMuted, fontSize: 17 },
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.work,
  },
  buttonLabel: { color: colors.text, fontSize: 18, fontWeight: '800' },
});
