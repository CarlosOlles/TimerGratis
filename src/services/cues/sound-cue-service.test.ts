import { TimerEvent } from '@/domain/timer/model';

import { createSoundCueService, SoundCueDriver } from './sound-cue-service';

const driver = (): jest.Mocked<SoundCueDriver> => ({
  countdown: jest.fn().mockResolvedValue(undefined),
  transition: jest.fn().mockResolvedValue(undefined),
  completion: jest.fn().mockResolvedValue(undefined),
});

describe('createSoundCueService', () => {
  it.each([
    [{ type: 'countdown', secondsRemaining: 3 }, 'countdown'],
    [{ type: 'phaseStarted', phase: { kind: 'preparation' } }, 'transition'],
    [{ type: 'workoutCompleted' }, 'completion'],
  ] as const)('maps %o to %s audio', async (event, expected) => {
    const audio = driver();
    const service = createSoundCueService(audio);

    await service.deliver(event as TimerEvent);

    expect(audio[expected]).toHaveBeenCalledTimes(1);
  });

  it.each([{ type: 'paused' }, { type: 'resumed' }] as const)(
    'leaves %o as haptic-only feedback',
    async (event) => {
      const audio = driver();
      const service = createSoundCueService(audio);

      await service.deliver(event);

      expect(audio.countdown).not.toHaveBeenCalled();
      expect(audio.transition).not.toHaveBeenCalled();
      expect(audio.completion).not.toHaveBeenCalled();
    },
  );
});
