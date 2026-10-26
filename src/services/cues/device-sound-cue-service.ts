import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { createSoundCueService } from './sound-cue-service';

let audioModeReady: Promise<void> | undefined;

function configureAudio(): Promise<void> {
  audioModeReady ??= setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });
  return audioModeReady;
}

const players = {
  countdown: createAudioPlayer(require('../../../assets/audio/countdown.wav'), {
    downloadFirst: true,
  }),
  transition: createAudioPlayer(
    require('../../../assets/audio/transition.wav'),
    {
      downloadFirst: true,
    },
  ),
  completion: createAudioPlayer(
    require('../../../assets/audio/completion.wav'),
    {
      downloadFirst: true,
    },
  ),
};

async function replay(player: AudioPlayer): Promise<void> {
  await configureAudio();
  await player.seekTo(0);
  player.play();
}

export const deviceSoundCueService = createSoundCueService({
  countdown: () => replay(players.countdown),
  transition: () => replay(players.transition),
  completion: () => replay(players.completion),
});
