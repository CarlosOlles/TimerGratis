import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { deviceSoundCueService } from './device-sound-cue-service';

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    seekTo: jest.fn().mockResolvedValue(undefined),
  })),
  setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../../../assets/audio/bell.mp3', () => 'bell.mp3');
jest.mock('../../../assets/audio/beep_v2.mp3', () => 'beep_v2.mp3');
jest.mock('../../../assets/audio/completion.wav', () => 'completion.wav');
jest.mock('../../../assets/audio/transition.wav', () => 'transition.wav');

const mockedCreateAudioPlayer = jest.mocked(createAudioPlayer);
const mockedSetAudioModeAsync = jest.mocked(setAudioModeAsync);

describe('deviceSoundCueService', () => {
  it('uses the bell recording for workout completion', async () => {
    const bellSource = require('../../../assets/audio/bell.mp3');

    await deviceSoundCueService.deliver({ type: 'workoutCompleted' });

    expect(mockedCreateAudioPlayer).toHaveBeenNthCalledWith(4, bellSource, {
      downloadFirst: true,
    });
  });

  it('maps countdown, work, rest, and completion to distinct approved assets', () => {
    expect(mockedCreateAudioPlayer).toHaveBeenNthCalledWith(
      1,
      require('../../../assets/audio/beep_v2.mp3'),
      { downloadFirst: true },
    );
    expect(mockedCreateAudioPlayer).toHaveBeenNthCalledWith(
      2,
      require('../../../assets/audio/transition.wav'),
      { downloadFirst: true },
    );
    expect(mockedCreateAudioPlayer).toHaveBeenNthCalledWith(
      3,
      require('../../../assets/audio/completion.wav'),
      { downloadFirst: true },
    );
  });

  it('uses maximum documented volume and foreground mix-with-others mode', async () => {
    const players = mockedCreateAudioPlayer.mock.results.map(
      ({ value }) => value,
    );

    await deviceSoundCueService.deliver({
      type: 'phaseStarted',
      phase: { kind: 'work', round: 1, set: 1 },
    });

    expect(players).toHaveLength(4);
    for (const player of players) expect(player.volume).toBe(1);
    expect(mockedSetAudioModeAsync).toHaveBeenCalledWith({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    });
  });

  it('uses the rest recording for rest and between-set starts', async () => {
    const restPlayer = mockedCreateAudioPlayer.mock.results[2]?.value;

    await deviceSoundCueService.deliver({
      type: 'phaseStarted',
      phase: { kind: 'rest', round: 1, set: 1 },
    });
    await deviceSoundCueService.deliver({
      type: 'phaseStarted',
      phase: { kind: 'betweenSets', completedSet: 1 },
    });

    expect(restPlayer.play).toHaveBeenCalledTimes(2);
  });

  it('plays the countdown recording at 3, 2, and 1 seconds', async () => {
    const countdownPlayer = mockedCreateAudioPlayer.mock.results[0]?.value;

    await deviceSoundCueService.deliver({
      type: 'countdown',
      secondsRemaining: 3,
    });
    await deviceSoundCueService.deliver({
      type: 'countdown',
      secondsRemaining: 2,
    });
    await deviceSoundCueService.deliver({
      type: 'countdown',
      secondsRemaining: 1,
    });

    expect(countdownPlayer.seekTo).toHaveBeenCalledTimes(3);
    expect(countdownPlayer.play).toHaveBeenCalledTimes(3);
  });
});
