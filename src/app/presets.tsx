import { randomUUID } from 'expo-crypto';

import { PresetManager } from '@/features/presets/preset-manager';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';

const presetRepository = createDevicePresetRepository();

export default function PresetsScreen() {
  return (
    <PresetManager repository={presetRepository} generateId={randomUUID} />
  );
}
