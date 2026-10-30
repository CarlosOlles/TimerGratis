import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { createSoundCueService } from './sound-cue-service';
import { createRestartableSound } from './restartable-sound';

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
const countdown = createRestartableSound(players.countdown, configureAudio);

async function replay(player: AudioPlayer): Promise<void> {
  await configureAudio();
  await player.seekTo(0);
  player.play();
}

const soundCueService = createSoundCueService({
  countdown: () => countdown.replay(),
  transition: (phase) =>
    replay(
      phase.kind === 'rest' || phase.kind === 'betweenSets'
        ? players.rest
        : players.transition,
    ),
  completion: () => replay(players.completion),
});

export const deviceSoundCueService: typeof soundCueService = {
  async deliver(event) {
    // Never let a delayed countdown start after a pause or phase boundary.
    if (event.type !== 'countdown') countdown.stop();
    await soundCueService.deliver(event);
  },
};
