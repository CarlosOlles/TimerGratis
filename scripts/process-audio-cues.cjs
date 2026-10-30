// Offline only: node scripts/process-audio-cues.cjs <path-to-ffmpeg.exe>
// Always reads the pre-P-011 revision, so reruns never compound the gain.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const ffmpeg = process.argv[2];
if (!ffmpeg) throw new Error('Supply the path to FFmpeg 6.1.1');
const root = path.resolve(__dirname, '..');
const sourceRevision = 'a491951abb26fba2250c092f2f2f24975c7ad6ff';
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'p011-audio-'));
const run = (args) => execFileSync(ffmpeg, args, { maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const hash = (data) => createHash('sha256').update(data).digest('hex');
const db = (value) => 20 * Math.log10(value);

function measure(file, oversample = false) {
  const pcm = run(['-v', 'error', '-i', file, ...(oversample ? ['-af', 'aresample=176400'] : []), '-f', 'f32le', '-c:a', 'pcm_f32le', 'pipe:1']);
  let peak = 0;
  let power = 0;
  let clippedSamples = 0;
  for (let offset = 0; offset < pcm.length; offset += 4) {
    const value = pcm.readFloatLE(offset);
    peak = Math.max(peak, Math.abs(value));
    power += value * value;
    if (Math.abs(value) >= 1) clippedSamples += 1;
  }
  return { peakDbfs: db(peak), rmsDbfs: db(Math.sqrt(power / (pcm.length / 4))), samples: pcm.length / 4, clippedSamples };
}

const report = {
  sourceRevision,
  processor: run(['-version']).toString().split(/\r?\n/)[0],
  decision: '2026-10-30: product owner approved bell remaster with peak control after +20% exceeded full scale.',
  assets: [],
};

for (const name of ['transition.wav', 'completion.wav', 'bell.mp3']) {
  const source = execFileSync('git', ['show', `${sourceRevision}:assets/audio/${name}`], { cwd: root });
  const input = path.join(temporary, `source-${name}`);
  const output = path.join(temporary, name);
  fs.writeFileSync(input, source);
  const filter = name === 'bell.mp3'
    ? 'volume=1.2,alimiter=limit=0.9:attack=5:release=50:level=false:latency=true'
    : 'volume=1.2';
  const codec = name.endsWith('.wav') ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-b:a', '320k'];
  const args = ['-v', 'error', '-y', '-i', input, '-af', filter, ...codec, '-map_metadata', '-1', output];
  run(args);
  const before = measure(input);
  const after = measure(output);
  const oversampledPeakDbfs = measure(output, true).peakDbfs;
  if (after.clippedSamples || oversampledPeakDbfs >= 0 || before.samples !== after.samples) {
    throw new Error(`${name}: clipping or sample-count change; outputs retained in ${temporary}`);
  }
  report.assets.push({
    name, filter,
    command: ['ffmpeg', ...args.map((arg) => arg === input ? `source-${name}` : arg === output ? name : arg)].join(' '),
    sourceSha256: hash(source), outputSha256: hash(fs.readFileSync(output)),
    before, after, oversampledPeakDbfs,
    unboundedGainPeakDbfs: before.peakDbfs + db(1.2),
  });
}

// Publish only after every candidate passes the objective checks.
for (const asset of report.assets) {
  fs.copyFileSync(path.join(temporary, asset.name), path.join(root, 'assets', 'audio', asset.name));
}
fs.writeFileSync(path.join(root, 'docs', 'testing', 'p011-audio-analysis.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
