export type TabataConfiguration = {
  id: string;
  name: string;
  preparationSeconds: number;
  workSeconds: number;
  restSeconds: number;
  roundsPerSet: number;
  setCount: number;
  restBetweenSetsSeconds: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

export type ActivePhase =
  | { kind: 'preparation' }
  | { kind: 'work'; round: number; set: number }
  | { kind: 'rest'; round: number; set: number }
  | { kind: 'betweenSets'; completedSet: number };

export type TimerState =
  | { status: 'idle' }
  | { status: 'running'; phase: ActivePhase; phaseEndsAtMs: number }
  | { status: 'paused'; phase: ActivePhase; remainingMs: number }
  | { status: 'completed'; completedAtMs: number };

export type WorkoutSession = {
  id: string;
  configurationSnapshot: TabataConfiguration;
  startedAt: string;
  endedAt: string;
  outcome: 'completed' | 'abandoned';
  completedWorkIntervals: number;
  plannedWorkIntervals: number;
  activeSeconds: number;
};

export type TimerEvent =
  | { type: 'phaseStarted'; phase: ActivePhase }
  | { type: 'countdown'; secondsRemaining: 3 | 2 | 1 }
  | { type: 'paused' }
  | { type: 'resumed' }
  | { type: 'workoutCompleted' };
