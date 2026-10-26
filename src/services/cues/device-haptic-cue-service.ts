import * as Haptics from 'expo-haptics';

import { createHapticCueService } from './haptic-cue-service';

export const deviceHapticCueService = createHapticCueService({
  countdown: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  transition: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  pauseOrResume: () => Haptics.selectionAsync(),
  completion: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
});
