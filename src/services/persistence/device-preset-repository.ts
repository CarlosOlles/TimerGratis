import AsyncStorage from '@react-native-async-storage/async-storage';

import { createPresetRepository } from './preset-repository';

export function createDevicePresetRepository() {
  return createPresetRepository(AsyncStorage);
}
