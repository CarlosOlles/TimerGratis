import { TimerEvent } from '@/domain/timer/model';

import { createHapticCueService, HapticCueDriver } from './haptic-cue-service';

const driver = (): jest.Mocked<HapticCueDriver> => ({
  countdown: jest.fn().mockResolvedValue(undefined),
  transition: jest.fn().mockResolvedValue(undefined),
  pauseOrResume: jest.fn().mockResolvedValue(undefined),
  completion: jest.fn().mockResolvedValue(undefined),
});

describe('createHapticCueService', () => {
  it.each([
    [{ type: 'countdown', secondsRemaining: 3 }, 'countdown'],
    [{ type: 'phaseStarted', phase: { kind: 'preparation' } }, 'transition'],
    [{ type: 'paused' }, 'pauseOrResume'],
    [{ type: 'resumed' }, 'pauseOrResume'],
    [{ type: 'workoutCompleted' }, 'completion'],
  ] as const)('maps %o to %s feedback', async (event, expected) => {
    const haptics = driver();
    const service = createHapticCueService(haptics);

    await service.deliver(event as TimerEvent);

    expect(haptics[expected]).toHaveBeenCalledTimes(1);
  });
});
