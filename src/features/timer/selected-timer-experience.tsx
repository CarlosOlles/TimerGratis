import { ReactNode, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { TabataConfiguration } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import {
  ActiveSessionRepository,
  RecoverableTimerSession,
} from '@/services/persistence/active-session-repository';
import { PresetRepository } from '@/services/persistence/preset-repository';
import { TimerCueServices } from '@/services/cues/cue-dispatcher';

import { reconcileRecoveredSession } from './reconcile-recovered-session';
import { TimerExperience } from './timer-experience';
import { useLocalization } from '@/localization/localization-context';

type SelectedTimerExperienceProps = {
  repository: PresetRepository;
  recoveryRepository?: ActiveSessionRepository;
  cueServices?: TimerCueServices;
  idleContent?: ReactNode;
};

type SelectionState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      configuration: TabataConfiguration;
      recoveredSession: RecoverableTimerSession | null;
      recoveredAtMs: number;
    };

async function loadSelection(
  repository: PresetRepository,
): Promise<TabataConfiguration> {
  const [presets, selectedId] = await Promise.all([
    repository.list(),
    repository.getLastSelectedId(),
  ]);
  const classic =
    presets.find(({ id }) => id === CLASSIC_CONFIGURATION.id) ??
    CLASSIC_CONFIGURATION;
  return {
    ...(presets.find(({ id }) => id === selectedId) ?? classic),
  };
}

export function SelectedTimerExperience({
  repository,
  recoveryRepository,
  cueServices,
  idleContent,
}: SelectedTimerExperienceProps) {
  const { t } = useLocalization();
  const [selection, setSelection] = useState<SelectionState>({
    status: 'loading',
  });

  const load = async () => {
    try {
      setSelection({
        status: 'ready',
        configuration: await loadSelection(repository),
        recoveredSession: null,
        recoveredAtMs: 0,
      });
    } catch {
      setSelection({
        status: 'error',
        message: t('unableLoadSelection'),
      });
    }
  };

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadSelection(repository),
      recoveryRepository?.load() ?? Promise.resolve(null),
    ])
      .then(([configuration, storedSession]) => {
        if (!active) return;
        const recoveredAtMs = Date.now();
        const recovered = storedSession
          ? reconcileRecoveredSession(storedSession, recoveredAtMs)
          : null;
        if (recovered?.completed) {
          void recoveryRepository?.clear().catch(() => undefined);
        }
        setSelection({
          status: 'ready',
          configuration,
          recoveredSession: recovered?.session ?? null,
          recoveredAtMs,
        });
      })
      .catch(() => {
        if (active) {
          setSelection({
            status: 'error',
            message: t('unableLoadSelection'),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [recoveryRepository, repository, t]);

  if (selection.status === 'loading') {
    return (
      <View
        accessibilityLabel={t('loadingSelectedWorkout')}
        accessibilityRole="progressbar"
        style={styles.center}
      >
        <Text style={styles.body}>{t('loadingWorkout')}</Text>
      </View>
    );
  }

  if (selection.status === 'error') {
    return (
      <View accessibilityRole="alert" style={styles.center}>
        <Text style={styles.title}>{t('workoutUnavailable')}</Text>
        <Text style={styles.body}>{selection.message}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void load()}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>{t('tryAgain')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <TimerExperience
      configuration={selection.configuration}
      recoveryRepository={recoveryRepository}
      initialSession={selection.recoveredSession}
      initialNowMs={selection.recoveredAtMs}
      cueServices={cueServices}
      idleContent={idleContent}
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
