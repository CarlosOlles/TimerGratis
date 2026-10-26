import { TimerEvent } from '@/domain/timer/model';

import { TimerCueService } from './cue-dispatcher';

export type SoundCueDriver = {
  countdown(): Promise<void>;
  transition(): Promise<void>;
  completion(): Promise<void>;
};

export function createSoundCueService(driver: SoundCueDriver): TimerCueService {
  return {
    deliver(event: TimerEvent) {
      switch (event.type) {
        case 'countdown':
          return driver.countdown();
        case 'phaseStarted':
          return driver.transition();
        case 'workoutCompleted':
          return driver.completion();
        case 'paused':
        case 'resumed':
          return Promise.resolve();
      }
    },
  };
}
