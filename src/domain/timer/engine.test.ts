import { TimerMachine, TimerMachineState } from './engine';
import { CLASSIC_CONFIGURATION } from './validation';

const compactConfiguration = {
  ...CLASSIC_CONFIGURATION,
  preparationSeconds: 0,
  workSeconds: 2,
  restSeconds: 1,
  roundsPerSet: 2,
  setCount: 2,
  restBetweenSetsSeconds: 3,
};

describe('TimerMachine', () => {
  it('runs Classic 20/10 x 8 without a final-round rest', () => {
    const started = TimerMachine.start(CLASSIC_CONFIGURATION, 0);
    const finished = TimerMachine.tick(started.machine, 240_000);

    expect(finished.machine.state).toEqual({
      status: 'completed',
      completedAtMs: 240_000,
    });
    expect(
      finished.events.filter((event) => event.type === 'workoutCompleted'),
    ).toHaveLength(1);
  });

  it('skips zero-duration preparation and rest phases', () => {
    const configuration = {
      ...compactConfiguration,
      restSeconds: 0,
      setCount: 1,
      restBetweenSetsSeconds: 0,
    };

    const started = TimerMachine.start(configuration, 1_000);
    const afterFirstWork = TimerMachine.tick(started.machine, 3_000);

    expect(started.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'work', round: 1, set: 1 },
      phaseEndsAtMs: 3_000,
    });
    expect(afterFirstWork.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'work', round: 2, set: 1 },
      phaseEndsAtMs: 5_000,
    });
  });

  it('uses only between-set rest after the final round of a non-final set', () => {
    const started = TimerMachine.start(compactConfiguration, 0);
    const afterFirstSet = TimerMachine.tick(started.machine, 5_000);

    expect(afterFirstSet.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'betweenSets', completedSet: 1 },
      phaseEndsAtMs: 8_000,
    });
  });

  it('reconciles a large time jump across every expired phase', () => {
    const started = TimerMachine.start(compactConfiguration, 0);
    const reconciled = TimerMachine.tick(started.machine, 10_500);

    expect(reconciled.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'rest', round: 1, set: 2 },
      phaseEndsAtMs: 11_000,
    });
    expect(
      reconciled.events.filter((event) => event.type === 'countdown'),
    ).toEqual([{ type: 'countdown', secondsRemaining: 1 }]);
  });

  it('pauses and resumes with exact millisecond precision', () => {
    const started = TimerMachine.start(CLASSIC_CONFIGURATION, 1_000);
    const paused = TimerMachine.pause(started.machine, 4_250);
    const resumed = TimerMachine.resume(paused.machine, 20_000);

    expect(paused.machine.state).toEqual({
      status: 'paused',
      phase: { kind: 'preparation' },
      remainingMs: 6_750,
    });
    expect(resumed.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'preparation' },
      phaseEndsAtMs: 26_750,
    });
  });

  it('skips exactly one phase and reset returns to idle', () => {
    const started = TimerMachine.start(CLASSIC_CONFIGURATION, 0);
    const skipped = TimerMachine.skip(started.machine, 2_000);
    const reset = TimerMachine.reset(skipped.machine);

    expect(skipped.machine.state).toEqual({
      status: 'running',
      phase: { kind: 'work', round: 1, set: 1 },
      phaseEndsAtMs: 22_000,
    });
    expect(reset.machine.state).toEqual({ status: 'idle' });
  });

  it.each([
    [7_000, 3],
    [8_000, 2],
    [9_000, 1],
  ] as const)(
    'emits the %s millisecond countdown once',
    (nowMs, secondsRemaining) => {
      const started = TimerMachine.start(CLASSIC_CONFIGURATION, 0);
      const first = TimerMachine.tick(started.machine, nowMs);
      const duplicate = TimerMachine.tick(first.machine, nowMs);

      expect(first.events).toContainEqual({
        type: 'countdown',
        secondsRemaining,
      });
      expect(duplicate.events).not.toContainEqual({
        type: 'countdown',
        secondsRemaining,
      });
    },
  );

  it.each([
    { kind: 'preparation' } as const,
    { kind: 'work', round: 1, set: 1 } as const,
    { kind: 'rest', round: 1, set: 1 } as const,
    { kind: 'betweenSets', completedSet: 1 } as const,
  ])(
    'emits one countdown cue in each of the last three seconds of %o',
    (phase) => {
      let machine: TimerMachineState = {
        configuration: CLASSIC_CONFIGURATION,
        state: { status: 'running' as const, phase, phaseEndsAtMs: 5_000 },
        emittedEventKeys: [] as readonly string[],
      };
      const countdowns = [2_000, 3_000, 4_000].flatMap((nowMs) => {
        const update = TimerMachine.tick(machine, nowMs);
        machine = update.machine;
        return update.events.filter((event) => event.type === 'countdown');
      });

      expect(countdowns).toEqual([
        { type: 'countdown', secondsRemaining: 3 },
        { type: 'countdown', secondsRemaining: 2 },
        { type: 'countdown', secondsRemaining: 1 },
      ]);
    },
  );

  it('does not emit completion twice', () => {
    const started = TimerMachine.start(
      { ...compactConfiguration, setCount: 1 },
      0,
    );
    const completed = TimerMachine.tick(started.machine, 5_000);
    const duplicate = TimerMachine.tick(completed.machine, 10_000);

    expect(completed.events).toContainEqual({ type: 'workoutCompleted' });
    expect(duplicate.events).toEqual([]);
  });
});
