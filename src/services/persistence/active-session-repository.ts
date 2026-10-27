import { TimerMachineState } from '@/domain/timer/engine';
import {
  ActivePhase,
  TabataConfiguration,
  TimerState,
} from '@/domain/timer/model';
import { validateConfiguration } from '@/domain/timer/validation';

export const ACTIVE_SESSION_STORAGE_KEY =
  'tabata-gym-timer:active-session-state';

const CURRENT_SCHEMA_VERSION = 1;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type RecoveryStorageAdapter = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type RecoverableTimerSession = {
  id: string;
  startedAt: string;
  machine: TimerMachineState;
};

type StoredActiveSession = RecoverableTimerSession & {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
};

export class ActiveSessionStorageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ActiveSessionStorageError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertUuid(value: unknown, label: string): asserts value is string {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new ActiveSessionStorageError(`${label} must be a UUID`);
  }
}

function assertIsoUtc(value: unknown): asserts value is string {
  if (typeof value !== 'string') {
    throw new ActiveSessionStorageError(
      'Session start must be an ISO UTC timestamp',
    );
  }
  const timestamp = new Date(value);
  if (
    !Number.isFinite(timestamp.getTime()) ||
    timestamp.toISOString() !== value
  ) {
    throw new ActiveSessionStorageError(
      'Session start must be an ISO UTC timestamp',
    );
  }
}

function decodeConfiguration(value: unknown): TabataConfiguration {
  if (!isRecord(value)) {
    throw new ActiveSessionStorageError(
      'Recovery configuration must be an object',
    );
  }
  const configuration = value as TabataConfiguration;
  const expectedTypes =
    typeof configuration.id === 'string' &&
    typeof configuration.name === 'string' &&
    typeof configuration.preparationSeconds === 'number' &&
    typeof configuration.workSeconds === 'number' &&
    typeof configuration.restSeconds === 'number' &&
    typeof configuration.roundsPerSet === 'number' &&
    typeof configuration.setCount === 'number' &&
    typeof configuration.restBetweenSetsSeconds === 'number' &&
    typeof configuration.soundEnabled === 'boolean' &&
    typeof configuration.hapticsEnabled === 'boolean';
  if (!expectedTypes) {
    throw new ActiveSessionStorageError(
      'Recovery configuration has an invalid shape',
    );
  }
  assertUuid(configuration.id, 'Recovery configuration identifier');
  const validation = validateConfiguration(configuration);
  if (!validation.valid) {
    throw new ActiveSessionStorageError('Recovery configuration is invalid');
  }
  return { ...configuration, soundEnabled: true, hapticsEnabled: true };
}

function decodePhase(
  value: unknown,
  configuration: TabataConfiguration,
): ActivePhase {
  if (!isRecord(value) || typeof value.kind !== 'string') {
    throw new ActiveSessionStorageError('Recovery phase is invalid');
  }
  if (value.kind === 'preparation') return { kind: 'preparation' };
  if (value.kind === 'betweenSets') {
    if (
      !Number.isInteger(value.completedSet) ||
      (value.completedSet as number) < 1 ||
      (value.completedSet as number) >= configuration.setCount
    ) {
      throw new ActiveSessionStorageError('Between-set progress is invalid');
    }
    return { kind: 'betweenSets', completedSet: value.completedSet as number };
  }
  if (value.kind === 'work' || value.kind === 'rest') {
    if (
      !Number.isInteger(value.round) ||
      !Number.isInteger(value.set) ||
      (value.round as number) < 1 ||
      (value.round as number) > configuration.roundsPerSet ||
      (value.set as number) < 1 ||
      (value.set as number) > configuration.setCount
    ) {
      throw new ActiveSessionStorageError('Round or set progress is invalid');
    }
    return {
      kind: value.kind,
      round: value.round as number,
      set: value.set as number,
    };
  }
  throw new ActiveSessionStorageError('Recovery phase kind is invalid');
}

function decodeTimerState(
  value: unknown,
  configuration: TabataConfiguration,
): TimerState {
  if (!isRecord(value) || typeof value.status !== 'string') {
    throw new ActiveSessionStorageError('Recovery timer state is invalid');
  }
  if (value.status === 'running') {
    if (
      typeof value.phaseEndsAtMs !== 'number' ||
      !Number.isFinite(value.phaseEndsAtMs)
    ) {
      throw new ActiveSessionStorageError('Recovery deadline is invalid');
    }
    return {
      status: 'running',
      phase: decodePhase(value.phase, configuration),
      phaseEndsAtMs: value.phaseEndsAtMs,
    };
  }
  if (value.status === 'paused') {
    if (
      typeof value.remainingMs !== 'number' ||
      !Number.isFinite(value.remainingMs) ||
      value.remainingMs < 0
    ) {
      throw new ActiveSessionStorageError('Paused remaining time is invalid');
    }
    return {
      status: 'paused',
      phase: decodePhase(value.phase, configuration),
      remainingMs: value.remainingMs,
    };
  }
  throw new ActiveSessionStorageError(
    'Recovery timer state must be running or paused',
  );
}

function decodeStoredSession(value: unknown): StoredActiveSession {
  if (!isRecord(value) || value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new ActiveSessionStorageError(
      'Unsupported active-session storage schema version',
    );
  }
  assertUuid(value.id, 'Session identifier');
  assertIsoUtc(value.startedAt);
  if (!isRecord(value.machine)) {
    throw new ActiveSessionStorageError('Recovery machine must be an object');
  }
  const configuration = decodeConfiguration(value.machine.configuration);
  if (
    !Array.isArray(value.machine.emittedEventKeys) ||
    !value.machine.emittedEventKeys.every((key) => typeof key === 'string')
  ) {
    throw new ActiveSessionStorageError('Emitted event keys are invalid');
  }
  const emittedEventKeys = [...value.machine.emittedEventKeys] as string[];
  if (new Set(emittedEventKeys).size !== emittedEventKeys.length) {
    throw new ActiveSessionStorageError('Emitted event keys must be unique');
  }
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    id: value.id,
    startedAt: value.startedAt,
    machine: {
      configuration,
      state: decodeTimerState(value.machine.state, configuration),
      emittedEventKeys,
    },
  };
}

export function createActiveSessionRepository(storage: RecoveryStorageAdapter) {
  return {
    async load(): Promise<RecoverableTimerSession | null> {
      const stored = await storage.getItem(ACTIVE_SESSION_STORAGE_KEY);
      if (stored === null) return null;
      try {
        const { schemaVersion: _schemaVersion, ...session } =
          decodeStoredSession(JSON.parse(stored) as unknown);
        return session;
      } catch (error) {
        if (error instanceof ActiveSessionStorageError) throw error;
        throw new ActiveSessionStorageError(
          'Active-session storage contains malformed JSON',
          { cause: error },
        );
      }
    },

    async save(session: RecoverableTimerSession): Promise<void> {
      const stored = decodeStoredSession({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        ...session,
      });
      await storage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(stored));
    },

    async clear(): Promise<void> {
      await storage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    },
  };
}

export type ActiveSessionRepository = ReturnType<
  typeof createActiveSessionRepository
>;
