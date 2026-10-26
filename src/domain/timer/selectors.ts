import { TimerState } from './model';

export function remainingMilliseconds(
  state: TimerState,
  nowMs: number,
): number {
  switch (state.status) {
    case 'running':
      return Math.max(0, state.phaseEndsAtMs - nowMs);
    case 'paused':
      return Math.max(0, state.remainingMs);
    case 'idle':
    case 'completed':
      return 0;
  }
}

export function remainingSeconds(state: TimerState, nowMs: number): number {
  return Math.ceil(remainingMilliseconds(state, nowMs) / 1_000);
}
