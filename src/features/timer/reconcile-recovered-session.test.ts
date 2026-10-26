import { TimerMachine } from '@/domain/timer/engine';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { RecoverableTimerSession } from '@/services/persistence/active-session-repository';

import { reconcileRecoveredSession } from './reconcile-recovered-session';

const baseSession = (): RecoverableTimerSession => ({
  id: '018f70e5-2de9-7b35-8b34-5f773e4bc61a',
  startedAt: '2026-10-26T10:00:00.000Z',
  machine: TimerMachine.start(CLASSIC_CONFIGURATION, 0).machine,
});

describe('reconcileRecoveredSession', () => {
  it('advances across every expired phase without replaying transition cues', () => {
    const recovered = reconcileRecoveredSession(baseSession(), 65_000);

    expect(recovered.session.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'rest', round: 2, set: 1 },
      phaseEndsAtMs: 70_000,
    });
    expect(recovered.events).toEqual([]);
    expect(recovered.completed).toBe(false);
  });

  it('records a current countdown key without returning a stale cue', () => {
    const recovered = reconcileRecoveredSession(baseSession(), 8_000);

    expect(recovered.session.machine.emittedEventKeys).toContain(
      'countdown:10000:2',
    );
    expect(recovered.events).toEqual([]);
  });

  it('preserves paused precision without reconciliation', () => {
    const session = baseSession();
    session.machine = TimerMachine.pause(session.machine, 1_234).machine;

    const recovered = reconcileRecoveredSession(session, 100_000);

    expect(recovered.session.machine).toEqual(session.machine);
    expect(recovered.events).toEqual([]);
    expect(recovered.completed).toBe(false);
  });

  it('surfaces completion once while suppressing intermediate phase events', () => {
    const recovered = reconcileRecoveredSession(baseSession(), 240_000);

    expect(recovered.session.machine.state).toEqual({
      status: 'completed',
      completedAtMs: 240_000,
    });
    expect(recovered.events).toEqual([{ type: 'workoutCompleted' }]);
    expect(recovered.completed).toBe(true);

    const repeated = reconcileRecoveredSession(recovered.session, 300_000);
    expect(repeated.events).toEqual([]);
  });
});
