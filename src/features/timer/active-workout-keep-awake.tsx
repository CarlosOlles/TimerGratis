import { useKeepAwake } from 'expo-keep-awake';

export function ActiveWorkoutKeepAwake() {
  useKeepAwake('active-workout');
  return null;
}
