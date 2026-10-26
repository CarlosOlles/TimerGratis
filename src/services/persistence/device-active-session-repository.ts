import AsyncStorage from '@react-native-async-storage/async-storage';

import { createActiveSessionRepository } from './active-session-repository';

export function createDeviceActiveSessionRepository() {
  return createActiveSessionRepository(AsyncStorage);
}
