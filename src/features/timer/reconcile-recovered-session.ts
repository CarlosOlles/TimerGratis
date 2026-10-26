import { TimerMachine } from '@/domain/timer/engine';
import { TimerEvent } from '@/domain/timer/model';
import { RecoverableTimerSession } from '@/services/persistence/active-session-repository';

export type RecoveredSessionUpdate = {
  session: RecoverableTimerSession;
  events: TimerEvent[];
  completed: boolean;
};

export function reconcileRecoveredSession(
  session: RecoverableTimerSession,
  nowMs: number,
): RecoveredSessionUpdate {
  if (session.machine.state.status !== 'running') {
    return { session, events: [], completed: false };
  }

  const update = TimerMachine.tick(session.machine, nowMs);
  const events = update.events.filter(
    (event): event is Extract<TimerEvent, { type: 'workoutCompleted' }> =>
      event.type === 'workoutCompleted',
  );

  return {
    session: { ...session, machine: update.machine },
    events,
    completed: update.machine.state.status === 'completed',
  };
}
