import { TimerEvent } from '@/domain/timer/model';

import { TimerCueService } from './cue-dispatcher';

export type HapticCueDriver = {
  countdown(): Promise<void>;
  transition(): Promise<void>;
  pauseOrResume(): Promise<void>;
  completion(): Promise<void>;
};

export function createHapticCueService(
  driver: HapticCueDriver,
): TimerCueService {
  return {
    deliver(event: TimerEvent) {
      switch (event.type) {
        case 'countdown':
          return driver.countdown();
        case 'phaseStarted':
          return driver.transition();
        case 'paused':
        case 'resumed':
          return driver.pauseOrResume();
        case 'workoutCompleted':
          return driver.completion();
      }
    },
  };
}
