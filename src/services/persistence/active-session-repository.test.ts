import { TimerMachine } from '@/domain/timer/engine';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';

import {
  ACTIVE_SESSION_STORAGE_KEY,
  ActiveSessionStorageError,
  createActiveSessionRepository,
  RecoveryStorageAdapter,
} from './active-session-repository';

class MemoryStorage implements RecoveryStorageAdapter {
  values = new Map<string, string>();

  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  async removeItem(key: string) {
    this.values.delete(key);
  }
}

const SESSION_ID = '018f70e5-2de9-7b35-8b34-5f773e4bc61a';
const STARTED_AT = '2026-10-26T10:00:00.000Z';

describe('active session repository', () => {
  it('round-trips running state with exact deadlines and event keys', async () => {
    const storage = new MemoryStorage();
    const repository = createActiveSessionRepository(storage);
    const started = TimerMachine.start(CLASSIC_CONFIGURATION, 1_000).machine;
    const withCountdown = TimerMachine.tick(started, 8_000).machine;

    await repository.save({
      id: SESSION_ID,
      startedAt: STARTED_AT,
      machine: withCountdown,
    });

    await expect(repository.load()).resolves.toEqual({
      id: SESSION_ID,
      startedAt: STARTED_AT,
      machine: withCountdown,
    });
    expect(
      JSON.parse(storage.values.get(ACTIVE_SESSION_STORAGE_KEY) ?? ''),
    ).toEqual(expect.objectContaining({ schemaVersion: 1, id: SESSION_ID }));
  });

  it('round-trips paused state with exact remaining milliseconds', async () => {
    const repository = createActiveSessionRepository(new MemoryStorage());
    const started = TimerMachine.start(CLASSIC_CONFIGURATION, 1_000).machine;
    const paused = TimerMachine.pause(started, 2_234).machine;

    await repository.save({
      id: SESSION_ID,
      startedAt: STARTED_AT,
      machine: paused,
    });

    const restored = await repository.load();
    expect(restored?.machine.state).toEqual({
      status: 'paused',
      phase: { kind: 'preparation' },
      remainingMs: 8_766,
    });
  });

  it('accepts and normalizes disabled cue flags in version-one recovery data', async () => {
    const storage = new MemoryStorage();
    const machine = TimerMachine.start(
      { ...CLASSIC_CONFIGURATION, soundEnabled: false, hapticsEnabled: false },
      1_000,
    ).machine;
    storage.values.set(
      ACTIVE_SESSION_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        id: SESSION_ID,
        startedAt: STARTED_AT,
        machine,
      }),
    );
    const repository = createActiveSessionRepository(storage);

    const restored = await repository.load();

    expect(restored?.machine.configuration).toEqual({
      ...CLASSIC_CONFIGURATION,
      soundEnabled: true,
      hapticsEnabled: true,
    });
  });

  it('clears the recovery document', async () => {
    const repository = createActiveSessionRepository(new MemoryStorage());
    await repository.save({
      id: SESSION_ID,
      startedAt: STARTED_AT,
      machine: TimerMachine.start(CLASSIC_CONFIGURATION, 0).machine,
    });

    await repository.clear();

    await expect(repository.load()).resolves.toBeNull();
  });

  it.each([
    ['malformed JSON', '{'],
    ['a future schema', JSON.stringify({ schemaVersion: 2, id: SESSION_ID })],
    [
      'a non-UUID session identifier',
      JSON.stringify({ schemaVersion: 1, id: 'session' }),
    ],
  ])('rejects %s', async (_case, value) => {
    const storage = new MemoryStorage();
    storage.values.set(ACTIVE_SESSION_STORAGE_KEY, value);
    const repository = createActiveSessionRepository(storage);

    await expect(repository.load()).rejects.toThrow(ActiveSessionStorageError);
  });

  it('rejects duplicate emitted event keys and inactive states', async () => {
    const repository = createActiveSessionRepository(new MemoryStorage());
    const machine = TimerMachine.start(CLASSIC_CONFIGURATION, 0).machine;

    await expect(
      repository.save({
        id: SESSION_ID,
        startedAt: STARTED_AT,
        machine: { ...machine, emittedEventKeys: ['same', 'same'] },
      }),
    ).rejects.toThrow('unique');
    await expect(
      repository.save({
        id: SESSION_ID,
        startedAt: STARTED_AT,
        machine: { ...machine, state: { status: 'idle' } },
      }),
    ).rejects.toThrow('running or paused');
  });
});
