import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { createSoundCueService } from './sound-cue-service';

let audioModeReady: Promise<void> | undefined;

function configureAudio(): Promise<void> {
  audioModeReady ??= setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });
  return audioModeReady;
}

const players = {
  countdown: createAudioPlayer(require('../../../assets/audio/beep_v2.mp3'), {
    downloadFirst: true,
  }),
  transition: createAudioPlayer(
    require('../../../assets/audio/transition.wav'),
    {
      downloadFirst: true,
    },
  ),
  rest: createAudioPlayer(require('../../../assets/audio/completion.wav'), {
    downloadFirst: true,
  }),
  completion: createAudioPlayer(require('../../../assets/audio/bell.mp3'), {
    downloadFirst: true,
  }),
};

Object.values(players).forEach((player) => {
  player.volume = 1;
});
players.countdown.volume = 0.6;

async function replay(player: AudioPlayer): Promise<void> {
  await configureAudio();
  await player.seekTo(0);
  player.play();
}

export const deviceSoundCueService = createSoundCueService({
  countdown: () => replay(players.countdown),
  transition: (phase) =>
    replay(
      phase.kind === 'rest' || phase.kind === 'betweenSets'
        ? players.rest
        : players.transition,
    ),
  completion: () => replay(players.completion),
});
