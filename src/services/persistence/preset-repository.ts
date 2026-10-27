import { TabataConfiguration } from '@/domain/timer/model';
import { validateConfiguration } from '@/domain/timer/validation';

export const PRESET_STORAGE_KEY = 'tabata-gym-timer:preset-state';

const CURRENT_SCHEMA_VERSION = 1;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type StorageAdapter = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

type StoredPresetState = {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  presets: TabataConfiguration[];
  lastSelectedPresetId: string | null;
};

export class PresetStorageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'PresetStorageError';
  }
}

function emptyState(): StoredPresetState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    presets: [],
    lastSelectedPresetId: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertUuid(id: string, context: string): void {
  if (!UUID_PATTERN.test(id)) {
    throw new PresetStorageError(`${context} must be a UUID`);
  }
}

function decodeConfiguration(value: unknown): TabataConfiguration {
  if (!isRecord(value)) {
    throw new PresetStorageError('Stored preset must be an object');
  }

  const configuration = value as TabataConfiguration;
  const hasExpectedTypes =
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

  if (!hasExpectedTypes) {
    throw new PresetStorageError('Stored preset has an invalid shape');
  }
  assertUuid(configuration.id, 'Stored preset identifier');

  const validation = validateConfiguration(configuration);
  if (!validation.valid) {
    throw new PresetStorageError(
      `Stored preset is invalid: ${validation.errors
        .map(({ field, message }) => `${field} ${message}`)
        .join(', ')}`,
    );
  }

  return { ...configuration, soundEnabled: true, hapticsEnabled: true };
}

function enableMandatoryCues(
  configuration: TabataConfiguration,
): TabataConfiguration {
  return { ...configuration, soundEnabled: true, hapticsEnabled: true };
}

function decodeState(value: unknown): StoredPresetState {
  if (!isRecord(value) || value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new PresetStorageError('Unsupported preset storage schema version');
  }
  if (!Array.isArray(value.presets)) {
    throw new PresetStorageError('Stored presets must be an array');
  }
  if (
    value.lastSelectedPresetId !== null &&
    typeof value.lastSelectedPresetId !== 'string'
  ) {
    throw new PresetStorageError(
      'Stored last selection must be a UUID or null',
    );
  }
  if (typeof value.lastSelectedPresetId === 'string') {
    assertUuid(value.lastSelectedPresetId, 'Stored last selection');
  }

  const presets = value.presets.map(decodeConfiguration);
  const ids = new Set<string>();
  for (const preset of presets) {
    if (ids.has(preset.id)) {
      throw new PresetStorageError('Stored preset identifiers must be unique');
    }
    ids.add(preset.id);
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    presets,
    lastSelectedPresetId: value.lastSelectedPresetId,
  };
}

function validateForSave(configuration: TabataConfiguration): void {
  assertUuid(configuration.id, 'Preset identifier');
  const validation = validateConfiguration(configuration);
  if (!validation.valid) {
    throw new PresetStorageError(
      `Cannot persist invalid preset: ${validation.errors
        .map(({ field, message }) => `${field} ${message}`)
        .join(', ')}`,
    );
  }
}

export function createPresetRepository(storage: StorageAdapter) {
  const read = async (): Promise<StoredPresetState> => {
    const stored = await storage.getItem(PRESET_STORAGE_KEY);
    if (stored === null) return emptyState();

    try {
      return decodeState(JSON.parse(stored) as unknown);
    } catch (error) {
      if (error instanceof PresetStorageError) throw error;
      throw new PresetStorageError('Preset storage contains malformed JSON', {
        cause: error,
      });
    }
  };

  const write = async (state: StoredPresetState): Promise<void> => {
    await storage.setItem(PRESET_STORAGE_KEY, JSON.stringify(state));
  };

  return {
    async list(): Promise<TabataConfiguration[]> {
      const state = await read();
      return state.presets.map((preset) => ({ ...preset }));
    },

    async save(configuration: TabataConfiguration): Promise<void> {
      validateForSave(configuration);
      const normalizedConfiguration = enableMandatoryCues(configuration);
      const state = await read();
      const existingIndex = state.presets.findIndex(
        ({ id }) => id === normalizedConfiguration.id,
      );
      const presets = state.presets.map((preset) => ({ ...preset }));
      if (existingIndex === -1) presets.push(normalizedConfiguration);
      else presets[existingIndex] = normalizedConfiguration;
      await write({ ...state, presets });
    },

    async remove(id: string): Promise<void> {
      assertUuid(id, 'Preset identifier');
      const state = await read();
      await write({
        ...state,
        presets: state.presets.filter((preset) => preset.id !== id),
        lastSelectedPresetId:
          state.lastSelectedPresetId === id ? null : state.lastSelectedPresetId,
      });
    },

    async getLastSelectedId(): Promise<string | null> {
      return (await read()).lastSelectedPresetId;
    },

    async setLastSelectedId(id: string | null): Promise<void> {
      if (id !== null) assertUuid(id, 'Selected preset identifier');
      const state = await read();
      await write({ ...state, lastSelectedPresetId: id });
    },
  };
}

export type PresetRepository = ReturnType<typeof createPresetRepository>;
