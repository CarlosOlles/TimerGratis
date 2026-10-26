import {
  ActivePhase,
  TabataConfiguration,
  TimerEvent,
  TimerState,
} from './model';
import { validateConfiguration } from './validation';

export type TimerMachineState = {
  configuration: Readonly<TabataConfiguration>;
  state: TimerState;
  emittedEventKeys: readonly string[];
};

export type TimerUpdate = {
  machine: TimerMachineState;
  events: TimerEvent[];
};

function phaseDurationMs(
  phase: ActivePhase,
  configuration: TabataConfiguration,
): number {
  switch (phase.kind) {
    case 'preparation':
      return configuration.preparationSeconds * 1_000;
    case 'work':
      return configuration.workSeconds * 1_000;
    case 'rest':
      return configuration.restSeconds * 1_000;
    case 'betweenSets':
      return configuration.restBetweenSetsSeconds * 1_000;
  }
}

function nextPhase(
  phase: ActivePhase,
  configuration: TabataConfiguration,
): ActivePhase | null {
  switch (phase.kind) {
    case 'preparation':
      return { kind: 'work', round: 1, set: 1 };
    case 'rest':
      return { kind: 'work', round: phase.round + 1, set: phase.set };
    case 'betweenSets':
      return { kind: 'work', round: 1, set: phase.completedSet + 1 };
    case 'work':
      if (phase.round < configuration.roundsPerSet) {
        return { kind: 'rest', round: phase.round, set: phase.set };
      }
      if (phase.set < configuration.setCount) {
        return { kind: 'betweenSets', completedSet: phase.set };
      }
      return null;
  }
}

function startPhase(
  machine: TimerMachineState,
  phase: ActivePhase,
  startsAtMs: number,
): TimerUpdate {
  return {
    machine: {
      ...machine,
      state: {
        status: 'running',
        phase,
        phaseEndsAtMs:
          startsAtMs + phaseDurationMs(phase, machine.configuration),
      },
    },
    events: [{ type: 'phaseStarted', phase }],
  };
}

function complete(
  machine: TimerMachineState,
  completedAtMs: number,
): TimerUpdate {
  const eventKey = `completed:${completedAtMs}`;
  if (machine.emittedEventKeys.includes(eventKey)) {
    return {
      machine: { ...machine, state: { status: 'completed', completedAtMs } },
      events: [],
    };
  }
  return {
    machine: {
      ...machine,
      state: { status: 'completed', completedAtMs },
      emittedEventKeys: [...machine.emittedEventKeys, eventKey],
    },
    events: [{ type: 'workoutCompleted' }],
  };
}

function reconcile(machine: TimerMachineState, nowMs: number): TimerUpdate {
  let current = machine;
  const events: TimerEvent[] = [];

  while (
    current.state.status === 'running' &&
    current.state.phaseEndsAtMs <= nowMs
  ) {
    const expired = current.state;
    const followingPhase = nextPhase(expired.phase, current.configuration);
    const update = followingPhase
      ? startPhase(current, followingPhase, expired.phaseEndsAtMs)
      : complete(current, expired.phaseEndsAtMs);
    current = update.machine;
    events.push(...update.events);
  }

  return { machine: current, events };
}

function tick(machine: TimerMachineState, nowMs: number): TimerUpdate {
  const reconciled = reconcile(machine, nowMs);
  const state = reconciled.machine.state;
  if (state.status !== 'running') return reconciled;

  const secondsRemaining = Math.ceil((state.phaseEndsAtMs - nowMs) / 1_000);
  if (secondsRemaining < 1 || secondsRemaining > 3) return reconciled;

  const countdown = secondsRemaining as 1 | 2 | 3;
  const eventKey = `countdown:${state.phaseEndsAtMs}:${countdown}`;
  if (reconciled.machine.emittedEventKeys.includes(eventKey)) return reconciled;

  return {
    machine: {
      ...reconciled.machine,
      emittedEventKeys: [...reconciled.machine.emittedEventKeys, eventKey],
    },
    events: [
      ...reconciled.events,
      { type: 'countdown', secondsRemaining: countdown },
    ],
  };
}

function start(configuration: TabataConfiguration, nowMs: number): TimerUpdate {
  const validation = validateConfiguration(configuration);
  if (!validation.valid) {
    const details = validation.errors
      .map(({ field, message }) => `${field} ${message}`)
      .join(', ');
    throw new RangeError(`Invalid Tabata configuration: ${details}`);
  }

  const machine: TimerMachineState = {
    configuration: Object.freeze({ ...configuration }),
    state: { status: 'idle' },
    emittedEventKeys: [],
  };
  const initial = startPhase(machine, { kind: 'preparation' }, nowMs);
  const reconciled = reconcile(initial.machine, nowMs);
  return {
    machine: reconciled.machine,
    events: [...initial.events, ...reconciled.events],
  };
}

function pause(machine: TimerMachineState, nowMs: number): TimerUpdate {
  const reconciled = tick(machine, nowMs);
  const state = reconciled.machine.state;
  if (state.status !== 'running') return reconciled;

  return {
    machine: {
      ...reconciled.machine,
      state: {
        status: 'paused',
        phase: state.phase,
        remainingMs: Math.max(0, state.phaseEndsAtMs - nowMs),
      },
    },
    events: [...reconciled.events, { type: 'paused' }],
  };
}

function resume(machine: TimerMachineState, nowMs: number): TimerUpdate {
  const state = machine.state;
  if (state.status !== 'paused') return { machine, events: [] };
  return {
    machine: {
      ...machine,
      state: {
        status: 'running',
        phase: state.phase,
        phaseEndsAtMs: nowMs + state.remainingMs,
      },
    },
    events: [{ type: 'resumed' }],
  };
}

function skip(machine: TimerMachineState, nowMs: number): TimerUpdate {
  const state = machine.state;
  if (state.status !== 'running' && state.status !== 'paused')
    return { machine, events: [] };

  const followingPhase = nextPhase(state.phase, machine.configuration);
  if (!followingPhase) return complete(machine, nowMs);

  if (state.status === 'paused') {
    return {
      machine: {
        ...machine,
        state: {
          status: 'paused',
          phase: followingPhase,
          remainingMs: phaseDurationMs(followingPhase, machine.configuration),
        },
      },
      events: [{ type: 'phaseStarted', phase: followingPhase }],
    };
  }

  const started = startPhase(machine, followingPhase, nowMs);
  const reconciled = reconcile(started.machine, nowMs);
  return {
    machine: reconciled.machine,
    events: [...started.events, ...reconciled.events],
  };
}

function reset(machine: TimerMachineState): TimerUpdate {
  return {
    machine: { ...machine, state: { status: 'idle' }, emittedEventKeys: [] },
    events: [],
  };
}

export const TimerMachine = { start, tick, pause, resume, skip, reset };
