import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActivePhase,
  TabataConfiguration,
  TimerState,
} from '@/domain/timer/model';
import { remainingSeconds } from '@/domain/timer/selectors';
import { colors, spacing } from '@/design/tokens';

type TimerScreenProps = {
  configuration: Readonly<TabataConfiguration>;
  state: TimerState;
  nowMs: number;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onSkip?: () => void;
  idleContent?: ReactNode;
};

const phaseNames: Record<ActivePhase['kind'], string> = {
  preparation: 'Prepare',
  work: 'Work',
  rest: 'Rest',
  betweenSets: 'Between sets',
};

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
): { round: string; set: string } {
  if (phase?.kind === 'betweenSets') {
    return {
      round: `Next: Round 1 of ${configuration.roundsPerSet}`,
      set: `Next: Set ${phase.completedSet + 1} of ${configuration.setCount}`,
    };
  }

  const round =
    phase?.kind === 'work' || phase?.kind === 'rest' ? phase.round : 1;
  const set = phase?.kind === 'work' || phase?.kind === 'rest' ? phase.set : 1;
  return {
    round: `Round ${round} of ${configuration.roundsPerSet}`,
    set: `Set ${set} of ${configuration.setCount}`,
  };
}

function statePresentation(state: TimerState): {
  status: string;
  phase?: ActivePhase;
  phaseName?: string;
} {
  switch (state.status) {
    case 'idle':
      return { status: 'Ready' };
    case 'completed':
      return { status: 'Workout complete' };
    case 'running':
      return { status: phaseNames[state.phase.kind], phase: state.phase };
    case 'paused':
      return {
        status: 'Paused',
        phase: state.phase,
        phaseName: phaseNames[state.phase.kind],
      };
  }
}

export function TimerScreen({
  configuration,
  state,
  nowMs,
  onStart,
  onPause,
  onResume,
  onSkip,
  idleContent,
}: TimerScreenProps) {
  const presentation = statePresentation(state);
  const seconds = displaySeconds(state, configuration, nowMs);
  const progress = progressText(presentation.phase, configuration);

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.workoutName}>
        {configuration.name}
      </Text>
      <View accessibilityRole="summary" style={styles.timerRegion}>
        <Text style={styles.status}>{presentation.status}</Text>
        {presentation.phaseName ? (
          <Text style={styles.phaseName}>{presentation.phaseName}</Text>
        ) : null}
        <Text
          accessibilityLabel={`${seconds} seconds remaining`}
          accessibilityLiveRegion="polite"
          style={styles.time}
        >
          {formatTime(seconds)}
        </Text>
      </View>
      {state.status === 'completed' ? (
        <Text style={styles.progress}>
          {configuration.roundsPerSet * configuration.setCount} rounds finished
        </Text>
      ) : (
        <View style={styles.progressGroup}>
          <Text style={styles.progress}>{progress.round}</Text>
          <Text style={styles.progress}>{progress.set}</Text>
        </View>
      )}
      <View style={styles.controls}>
        {state.status === 'idle' && onStart ? (
          <TimerButton label="Start workout" onPress={onStart} primary />
        ) : null}
        {state.status === 'running' && onPause ? (
          <TimerButton label="Pause workout" onPress={onPause} primary />
        ) : null}
        {state.status === 'paused' && onResume ? (
          <TimerButton label="Resume workout" onPress={onResume} primary />
        ) : null}
        {(state.status === 'running' || state.status === 'paused') && onSkip ? (
          <TimerButton label="Skip phase" onPress={onSkip} />
        ) : null}
      </View>
      {state.status === 'idle' ? idleContent : null}
    </View>
  );
}

function TimerButton({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, primary && styles.primaryButton]}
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
    color: colors.textMuted,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  timerRegion: { alignItems: 'center', gap: spacing.sm },
  status: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  phaseName: { color: colors.textMuted, fontSize: 20, fontWeight: '700' },
  time: {
    color: colors.text,
    fontSize: 88,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
    letterSpacing: -3,
  },
  progressGroup: { gap: spacing.xs },
  progress: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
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
  buttonLabel: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
