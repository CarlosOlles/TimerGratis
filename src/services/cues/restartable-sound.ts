type Player = {
  pause(): void;
  seekTo(
    seconds: number,
    toleranceBefore: number,
    toleranceAfter: number,
  ): Promise<void>;
  play(): void;
};

// SDK 58 play/pause are synchronous commands; seekTo is asynchronous. Serialize
// seeks so an older native seek cannot rewind a newer beep after it starts.
export function createRestartableSound(
  player: Player,
  ready: () => Promise<void>,
) {
  let generation = 0;
  let pending = Promise.resolve();

  return {
    stop() {
      generation += 1;
      player.pause();
    },
    async replay(): Promise<void> {
      const request = ++generation;
      player.pause();
      const playback = pending.then(async () => {
        if (request !== generation) return;
        await ready();
        if (request !== generation) return;
        await player.seekTo(0, 0, 0);
        if (request !== generation) return;
        player.play();
      });
      // A failed cue must not poison the next request's queue.
      pending = playback.catch(() => undefined);
      await playback;
    },
  };
}
