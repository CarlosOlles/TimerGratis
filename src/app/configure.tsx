import { useLocalSearchParams, useRouter } from 'expo-router';
import { randomUUID } from 'expo-crypto';

import { NewPresetEditor } from '@/features/configuration/new-preset-editor';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';

const presetRepository = createDevicePresetRepository();

export default function ConfigureScreen() {
  const router = useRouter();
  const { returnTo, mode } = useLocalSearchParams<{
    returnTo?: string;
    mode?: string;
  }>();
  const leave = () =>
    router.dismissTo(returnTo === 'presets' ? '/presets' : '/');

  return (
    <NewPresetEditor
      repository={presetRepository}
      generateId={randomUUID}
      mode={mode === 'create' ? 'create' : 'selected'}
      onSaved={leave}
      onCancel={leave}
    />
  );
}
