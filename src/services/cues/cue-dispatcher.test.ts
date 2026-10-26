import { TimerEvent } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';

import { dispatchTimerEvents, TimerCueService } from './cue-dispatcher';

const service = (): jest.Mocked<TimerCueService> => ({
  deliver: jest.fn().mockResolvedValue(undefined),
});

describe('dispatchTimerEvents', () => {
  it('delivers events to independently enabled sound and haptic services', async () => {
    const sound = service();
    const haptics = service();
    const event: TimerEvent = { type: 'countdown', secondsRemaining: 3 };

    await dispatchTimerEvents([event], CLASSIC_CONFIGURATION, {
      sound,
      haptics,
    });

    expect(sound.deliver).toHaveBeenCalledWith(event);
    expect(haptics.deliver).toHaveBeenCalledWith(event);
  });

  it('honors sound and haptic preferences independently', async () => {
    const sound = service();
    const haptics = service();
    const event: TimerEvent = { type: 'paused' };

    await dispatchTimerEvents(
      [event],
      {
        ...CLASSIC_CONFIGURATION,
        soundEnabled: false,
        hapticsEnabled: true,
      },
      { sound, haptics },
    );

    expect(sound.deliver).not.toHaveBeenCalled();
    expect(haptics.deliver).toHaveBeenCalledWith(event);
  });

  it('isolates a service failure and continues delivering later cues', async () => {
    const sound = service();
    sound.deliver.mockRejectedValueOnce(new Error('Audio unavailable'));
    const haptics = service();
    const events: TimerEvent[] = [
      { type: 'countdown', secondsRemaining: 2 },
      { type: 'countdown', secondsRemaining: 1 },
    ];

    await expect(
      dispatchTimerEvents(events, CLASSIC_CONFIGURATION, { sound, haptics }),
    ).resolves.toBeUndefined();

    expect(sound.deliver).toHaveBeenCalledTimes(2);
    expect(haptics.deliver).toHaveBeenCalledTimes(2);
  });

  it('collapses immediate zero-duration phase transitions to the current phase', async () => {
    const sound = service();
    const preparation: TimerEvent = {
      type: 'phaseStarted',
      phase: { kind: 'preparation' },
    };
    const work: TimerEvent = {
      type: 'phaseStarted',
      phase: { kind: 'work', round: 1, set: 1 },
    };

    await dispatchTimerEvents([preparation, work], CLASSIC_CONFIGURATION, {
      sound,
    });

    expect(sound.deliver).toHaveBeenCalledTimes(1);
    expect(sound.deliver).toHaveBeenCalledWith(work);
  });
});
