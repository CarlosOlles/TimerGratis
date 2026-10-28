import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ActivePhase,
  TabataConfiguration,
  TimerState,
} from '@/domain/timer/model';
import { remainingSeconds } from '@/domain/timer/selectors';
import { colors, spacing } from '@/design/tokens';
import { MessageKey } from '@/localization/catalogs';
import { useLocalization } from '@/localization/localization-context';
import { motivationCatalogs, selectMotivation } from './motivation';

type TimerScreenProps = {
  configuration: Readonly<TabataConfiguration>;
  state: TimerState;
  nowMs: number;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onSkip?: () => void;
  onReset?: () => void;
  onAbandon?: () => void;
  onDone?: () => void;
  idleContent?: ReactNode;
  selectMotivationMessage?: (messages: readonly unknown[]) => string | null;
};

function screenColor(
  state: TimerState,
  seconds: number,
  nowMs: number,
): string {
  if (state.status === 'running' && seconds > 0 && seconds <= 3) {
    return Math.floor(nowMs / 500) % 2 === 0
      ? colors.countdownYellow
      : colors.countdownOrange;
  }

  if (state.status === 'running') {
    switch (state.phase.kind) {
      case 'preparation':
        return colors.preparation;
      case 'work':
        return colors.work;
      case 'rest':
      case 'betweenSets':
        return colors.rest;
    }
  }

  if (state.status === 'paused') return colors.paused;
  if (state.status === 'completed') return colors.completed;
  return colors.background;
}

function secondsForIdle(configuration: TabataConfiguration): number {
  return configuration.preparationSeconds || configuration.workSeconds;
}

function displaySeconds(
  state: TimerState,
  configuration: TabataConfiguration,
  nowMs: number,
): number {
  return state.status === 'idle'
    ? secondsForIdle(configuration)
    : remainingSeconds(state, nowMs);
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function progressText(
  phase: ActivePhase | undefined,
  configuration: TabataConfiguration,
  t: ReturnType<typeof useLocalization>['t'],
): { round: string; set: string } {
  if (phase?.kind === 'betweenSets') {
    return {
      round: t('nextRoundOf', {
        current: 1,
        total: configuration.roundsPerSet,
      }),
      set: t('nextSetOf', {
        current: phase.completedSet + 1,
        total: configuration.setCount,
      }),
    };
  }

  const round =
    phase?.kind === 'work' || phase?.kind === 'rest' ? phase.round : 1;
  const set = phase?.kind === 'work' || phase?.kind === 'rest' ? phase.set : 1;
  return {
    round: t('roundOf', { current: round, total: configuration.roundsPerSet }),
    set: t('setOf', { current: set, total: configuration.setCount }),
  };
}

function statePresentation(
  state: TimerState,
  t: ReturnType<typeof useLocalization>['t'],
): {
  status: string;
  phase?: ActivePhase;
  phaseName?: string;
} {
  switch (state.status) {
    case 'idle':
      return { status: t('ready') };
    case 'completed':
      return { status: t('workoutComplete') };
    case 'running':
      return { status: t(phaseKey(state.phase.kind)), phase: state.phase };
    case 'paused':
      return {
        status: t('paused'),
        phase: state.phase,
        phaseName: t(phaseKey(state.phase.kind)),
      };
  }
}

function phaseKey(kind: ActivePhase['kind']): MessageKey {
  return kind === 'preparation' ? 'prepare' : kind === 'work' ? 'work' : 'rest';
}

export function TimerScreen({
  configuration,
  state,
  nowMs,
  onStart,
  onPause,
  onResume,
  onSkip,
  onReset,
  onAbandon,
  onDone,
  idleContent,
  selectMotivationMessage = selectMotivation,
}: TimerScreenProps) {
  const { locale, t } = useLocalization();
  const presentation = statePresentation(state, t);
  const seconds = displaySeconds(state, configuration, nowMs);
  const progress = progressText(presentation.phase, configuration, t);
  const backgroundColor = screenColor(state, seconds, nowMs);

  return (
    <SafeAreaView
      testID="timer-screen"
      style={[styles.screen, { backgroundColor }]}
    >
      <Text accessibilityRole="header" style={styles.workoutName}>
        {configuration.name}
      </Text>
      <View accessibilityRole="summary" style={styles.timerRegion}>
        <Text
          style={[
            styles.status,
            state.status === 'running' && styles.activeStatus,
          ]}
        >
          {presentation.status}
        </Text>
        {presentation.phaseName ? (
          <Text style={styles.phaseName}>{presentation.phaseName}</Text>
        ) : null}
        <Text
          accessibilityRole="timer"
          accessibilityLabel={t('secondsRemaining', { count: seconds })}
          adjustsFontSizeToFit
          minimumFontScale={0.55}
          numberOfLines={1}
          style={styles.time}
        >
          {formatTime(seconds)}
        </Text>
      </View>
      {state.status === 'completed' ? (
        <View style={styles.progressGroup}>
          <Text style={styles.progress}>
            {t('roundsFinished', {
              count: configuration.roundsPerSet * configuration.setCount,
            })}
          </Text>
          <CompletionMotivation
            key={locale}
            messages={motivationCatalogs[locale]}
            selectMessage={selectMotivationMessage}
          />
        </View>
      ) : (
        <View style={styles.progressGroup}>
          <Text style={styles.progress}>{progress.round}</Text>
          <Text style={styles.progress}>{progress.set}</Text>
        </View>
      )}
      <View style={styles.controls}>
        {state.status === 'idle' && onStart ? (
          <TimerButton label={t('startWorkout')} onPress={onStart} primary />
        ) : null}
        {state.status === 'running' && onPause ? (
          <TimerButton label={t('pauseWorkout')} onPress={onPause} primary />
        ) : null}
        {state.status === 'paused' && onResume ? (
          <TimerButton label={t('resumeWorkout')} onPress={onResume} primary />
        ) : null}
        {(state.status === 'running' || state.status === 'paused') && onSkip ? (
          <TimerButton label={t('skipPhase')} onPress={onSkip} />
        ) : null}
        {(state.status === 'running' || state.status === 'paused') &&
        onReset ? (
          <TimerButton label={t('resetWorkout')} onPress={onReset} />
        ) : null}
        {(state.status === 'running' || state.status === 'paused') &&
        onAbandon ? (
          <TimerButton label={t('endWorkout')} onPress={onAbandon} danger />
        ) : null}
        {state.status === 'completed' && onDone ? (
          <TimerButton label={t('done')} onPress={onDone} primary />
        ) : null}
      </View>
      {state.status === 'idle' ? idleContent : null}
    </SafeAreaView>
  );
}

function CompletionMotivation({
  messages,
  selectMessage,
}: {
  messages: readonly unknown[];
  selectMessage: (messages: readonly unknown[]) => string | null;
}) {
  const [message] = useState(() => selectMessage(messages));
  return message ? <Text style={styles.motivation}>{message}</Text> : null;
}

function TimerButton({
  label,
  onPress,
  primary = false,
  danger = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        primary && styles.primaryButton,
        danger && styles.dangerButton,
      ]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  workoutName: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },
  timerRegion: { alignItems: 'center', gap: spacing.sm },
  status: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  activeStatus: {
    flexShrink: 1,
    fontSize: 56,
    fontWeight: '900',
    maxWidth: '100%',
  },
  phaseName: { color: colors.text, fontSize: 28, fontWeight: '800' },
  time: {
    color: colors.text,
    fontSize: 88,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
    letterSpacing: -3,
    maxWidth: '100%',
  },
  progressGroup: { gap: spacing.xs },
  progress: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  motivation: {
    color: colors.text,
    fontSize: 20,
    textAlign: 'center',
    flexShrink: 1,
  },
  controls: { gap: spacing.sm },
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  primaryButton: { backgroundColor: colors.work, borderColor: colors.work },
  dangerButton: { borderColor: colors.danger },
  buttonLabel: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
