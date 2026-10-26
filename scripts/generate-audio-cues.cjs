const fs = require('node:fs');
const path = require('node:path');

const sampleRate = 44100;
const outputDirectory = path.join(__dirname, '..', 'assets', 'audio');

function envelope(time, duration) {
  const attack = Math.min(time / 0.008, 1);
  const release = Math.min((duration - time) / 0.04, 1);
  return Math.max(0, Math.min(attack, release));
}

function makeWave(filename, duration, signal) {
  const sampleCount = Math.ceil(duration * sampleRate);
  const dataSize = sampleCount * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / sampleRate;
    const value = Math.max(-1, Math.min(1, signal(time, duration)));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + index * 2);
  }

  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(path.join(outputDirectory, filename), buffer);
}

function tone(frequency, time, duration, volume = 0.35) {
  return (
    Math.sin(2 * Math.PI * frequency * time) *
    envelope(time, duration) *
    volume
  );
}

makeWave('countdown.wav', 0.11, (time, duration) =>
  tone(880, time, duration, 0.28),
);

makeWave('transition.wav', 0.22, (time) => {
  const localTime = time % 0.11;
  const frequency = time < 0.11 ? 660 : 990;
  return tone(frequency, localTime, 0.11, 0.32);
});

makeWave('completion.wav', 0.48, (time) => {
  const noteDuration = 0.16;
  const note = Math.min(Math.floor(time / noteDuration), 2);
  const localTime = time - note * noteDuration;
  const frequencies = [523.25, 659.25, 783.99];
  return tone(frequencies[note], localTime, noteDuration, 0.34);
});
