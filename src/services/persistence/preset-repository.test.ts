import { TabataConfiguration } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';

import {
  createPresetRepository,
  PRESET_STORAGE_KEY,
  PresetStorageError,
  StorageAdapter,
} from './preset-repository';

class MemoryStorage implements StorageAdapter {
  values = new Map<string, string>();

  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

const USER_PRESET: TabataConfiguration = {
  ...CLASSIC_CONFIGURATION,
  id: '018f70e5-2de9-7b35-8b34-5f773e4bc61a',
  name: 'Heavy bag',
};

describe('preset repository', () => {
  it('rejects corrupt or dangling selected data without writing', async () => {
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);
    for (const payload of [
      'broken json',
      JSON.stringify({
        schemaVersion: 1,
        presets: [],
        lastSelectedPresetId: USER_PRESET.id,
      }),
    ]) {
      storage.values.set(PRESET_STORAGE_KEY, payload);
      await expect(repository.getSelected()).rejects.toThrow(
        PresetStorageError,
      );
      await expect(repository.updateSelected(USER_PRESET)).rejects.toThrow(
        PresetStorageError,
      );
      expect(storage.values.get(PRESET_STORAGE_KEY)).toBe(payload);
    }
  });

  it('serializes deletion and edits across repository instances without resurrection', async () => {
    const storage = new MemoryStorage();
    const editor = createPresetRepository(storage);
    const manager = createPresetRepository(storage);
    await editor.save(USER_PRESET);
    await editor.setLastSelectedId(USER_PRESET.id);
    const deletion = manager.remove(USER_PRESET.id);
    const saving = editor.updateSelected({ ...USER_PRESET, name: 'Old draft' });
    await deletion;
    await expect(saving).rejects.toThrow(PresetStorageError);
    await expect(editor.list()).resolves.toEqual([]);
    await expect(editor.getLastSelectedId()).resolves.toBeNull();
  });

  it('never overwrites a different selection and preserves preset order', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save(USER_PRESET);
    await repository.save(CLASSIC_CONFIGURATION);
    await repository.setLastSelectedId(USER_PRESET.id);
    await repository.updateSelected({ ...USER_PRESET, name: 'Edited' });
    expect((await repository.list()).map(({ id }) => id)).toEqual([
      USER_PRESET.id,
      CLASSIC_CONFIGURATION.id,
    ]);
    await repository.setLastSelectedId(CLASSIC_CONFIGURATION.id);
    await expect(repository.updateSelected(USER_PRESET)).rejects.toThrow(
      PresetStorageError,
    );
    await expect(repository.getSelected()).resolves.toEqual(
      CLASSIC_CONFIGURATION,
    );
  });
  it('starts with version-one empty storage', async () => {
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);

    await expect(repository.list()).resolves.toEqual([]);
    await expect(repository.getLastSelectedId()).resolves.toBeNull();
  });

  it('creates, updates, and round-trips presets through a versioned payload', async () => {
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);

    await repository.save(USER_PRESET);
    await repository.save({ ...USER_PRESET, name: 'Updated bag' });

    await expect(repository.list()).resolves.toEqual([
      { ...USER_PRESET, name: 'Updated bag' },
    ]);
    expect(JSON.parse(storage.values.get(PRESET_STORAGE_KEY) ?? '')).toEqual({
      schemaVersion: 1,
      presets: [{ ...USER_PRESET, name: 'Updated bag' }],
      lastSelectedPresetId: null,
    });
  });

  it('accepts stored disabled cue flags and normalizes them on load', async () => {
    const storage = new MemoryStorage();
    storage.values.set(
      PRESET_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        presets: [
          { ...USER_PRESET, soundEnabled: false, hapticsEnabled: false },
        ],
        lastSelectedPresetId: USER_PRESET.id,
      }),
    );
    const repository = createPresetRepository(storage);

    await expect(repository.list()).resolves.toEqual([
      { ...USER_PRESET, soundEnabled: true, hapticsEnabled: true },
    ]);
  });

  it('normalizes disabled cue flags before saving application data', async () => {
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);

    await repository.save({
      ...USER_PRESET,
      soundEnabled: false,
      hapticsEnabled: false,
    });

    expect(JSON.parse(storage.values.get(PRESET_STORAGE_KEY) ?? '')).toEqual(
      expect.objectContaining({
        presets: [{ ...USER_PRESET, soundEnabled: true, hapticsEnabled: true }],
      }),
    );
  });

  it('stores the last selection and clears it when that preset is removed', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save(USER_PRESET);
    await repository.setLastSelectedId(USER_PRESET.id);

    await expect(repository.getLastSelectedId()).resolves.toBe(USER_PRESET.id);
    await repository.remove(USER_PRESET.id);
    await expect(repository.list()).resolves.toEqual([]);
    await expect(repository.getLastSelectedId()).resolves.toBeNull();
  });

  it('can remember the built-in Classic UUID without persisting it as user data', async () => {
    const repository = createPresetRepository(new MemoryStorage());

    await repository.setLastSelectedId(CLASSIC_CONFIGURATION.id);

    await expect(repository.getLastSelectedId()).resolves.toBe(
      CLASSIC_CONFIGURATION.id,
    );
    await expect(repository.list()).resolves.toEqual([]);
  });

  it('rejects invalid presets before they cross the persistence boundary', async () => {
    const repository = createPresetRepository(new MemoryStorage());

    await expect(
      repository.save({ ...USER_PRESET, workSeconds: 0 }),
    ).rejects.toThrow(PresetStorageError);
    await expect(
      repository.save({ ...USER_PRESET, id: 'not-a-uuid' }),
    ).rejects.toThrow('UUID');
  });

  it.each([
    ['malformed JSON', '{'],
    [
      'an unsupported future schema',
      JSON.stringify({
        schemaVersion: 2,
        presets: [],
        lastSelectedPresetId: null,
      }),
    ],
    [
      'invalid stored preset data',
      JSON.stringify({
        schemaVersion: 1,
        presets: [{ ...USER_PRESET, roundsPerSet: 0 }],
        lastSelectedPresetId: null,
      }),
    ],
  ])(
    'reports %s instead of silently discarding data',
    async (_case, storedValue) => {
      const storage = new MemoryStorage();
      storage.values.set(PRESET_STORAGE_KEY, storedValue);
      const repository = createPresetRepository(storage);

      await expect(repository.list()).rejects.toThrow(PresetStorageError);
    },
  );
});
