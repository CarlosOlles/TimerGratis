import { useRouter } from 'expo-router';
import { randomUUID } from 'expo-crypto';

import { NewPresetEditor } from '@/features/configuration/new-preset-editor';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';

const presetRepository = createDevicePresetRepository();

export default function ConfigureScreen() {
  const router = useRouter();

  return (
    <NewPresetEditor
      repository={presetRepository}
      generateId={randomUUID}
      onSaved={() => router.replace('/')}
    />
  );
}
