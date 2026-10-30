import { createRestartableSound } from './restartable-sound';
import { dispatchTimerEvents } from './cue-dispatcher';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function setup() {
  const calls: string[] = [];
  const player = {
    pause: jest.fn(() => {
      calls.push('pause');
    }),
    seekTo: jest.fn(async () => {
      calls.push('seek');
    }),
    play: jest.fn(() => {
      calls.push('play');
    }),
  };
  const ready = jest.fn(async (): Promise<void> => undefined);
  return { player, calls, ready, sound: createRestartableSound(player, ready) };
}

it('stops and restarts the same asset at zero for each of 3, 2, and 1', async () => {
  const { sound, player, calls } = setup();
  for (const seconds of [3, 2, 1]) {
    void seconds;
    await sound.replay();
  }
  expect(calls).toEqual([
    'pause',
    'seek',
    'play',
    'pause',
    'seek',
    'play',
    'pause',
    'seek',
    'play',
  ]);
  expect(player.seekTo).toHaveBeenCalledWith(0, 0, 0);
});

it('discards rapid obsolete requests while audio setup is delayed', async () => {
  const { sound, ready, player } = setup();
  const gate = deferred();
  ready.mockReturnValueOnce(gate.promise);
  const first = sound.replay();
  await Promise.resolve();
  const second = sound.replay();
  const third = sound.replay();
  gate.resolve();
  await Promise.all([first, second, third]);
  expect(player.pause).toHaveBeenCalledTimes(3);
  expect(player.seekTo).toHaveBeenCalledTimes(1);
  expect(player.play).toHaveBeenCalledTimes(1);
});

it('finishes an older seek before the newest seek, without playing the stale beep', async () => {
  const { sound, player } = setup();
  const gate = deferred();
  const started = deferred();
  player.seekTo.mockImplementationOnce(() => {
    started.resolve();
    return gate.promise;
  });
  const first = sound.replay();
  await started.promise;
  const second = sound.replay();
  const third = sound.replay();
  expect(player.seekTo).toHaveBeenCalledTimes(1);
  gate.resolve();
  await Promise.all([first, second, third]);
  expect(player.seekTo).toHaveBeenCalledTimes(2);
  expect(player.play).toHaveBeenCalledTimes(1);
});

it('cancels a delayed beep at a phase boundary or pause', async () => {
  const { sound, ready, player } = setup();
  const gate = deferred();
  ready.mockReturnValueOnce(gate.promise);
  const playback = sound.replay();
  sound.stop();
  gate.resolve();
  await playback;
  expect(player.play).not.toHaveBeenCalled();
});

it.each(['pause', 'seekTo', 'play'] as const)(
  'isolates %s failure and permits the next beep',
  async (method) => {
    const { sound, player } = setup();
    player[method].mockImplementationOnce(() => {
      throw new Error('Audio unavailable');
    });
    const haptics = { deliver: jest.fn(async () => undefined) };
    await expect(
      dispatchTimerEvents(
        [{ type: 'countdown', secondsRemaining: 3 }],
        CLASSIC_CONFIGURATION,
        { sound: { deliver: () => sound.replay() }, haptics },
      ),
    ).resolves.toBeUndefined();
    expect(haptics.deliver).toHaveBeenCalledTimes(1);
    await expect(sound.replay()).resolves.toBeUndefined();
    expect(player.play).toHaveBeenCalled();
  },
);

it('delivers haptics without waiting for an unresolved audio seek', async () => {
  const { sound, player } = setup();
  const gate = deferred();
  player.seekTo.mockReturnValueOnce(gate.promise);
  const haptics = { deliver: jest.fn(async () => undefined) };
  const delivery = dispatchTimerEvents(
    [{ type: 'countdown', secondsRemaining: 3 }],
    CLASSIC_CONFIGURATION,
    { sound: { deliver: () => sound.replay() }, haptics },
  );
  expect(haptics.deliver).toHaveBeenCalledTimes(1);
  gate.resolve();
  await delivery;
});
