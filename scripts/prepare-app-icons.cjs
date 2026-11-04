const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Jimp = require('jimp-compact');

// jimp-compact 0.16.1 is already locked through @expo/image-utils.
// Creative/background edits are committed masters; this only sizes platform assets.
const root = path.dirname(require.resolve('../package.json'));
const directory = path.join(root, 'assets', 'images');
const checkOnly = process.argv.includes('--check');
const size = 1024;
const background = 0x030d18ff;

function bounds(image) {
  let left = image.bitmap.width;
  let top = image.bitmap.height;
  let right = -1;
  let bottom = -1;
  image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, i) {
    if (this.bitmap.data[i + 3] > 0) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  });
  assert(right >= left, 'Cutout must contain visible pixels');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function save(name, image) {
  const destination = path.join(directory, name);
  const png = await image.getBufferAsync(Jimp.MIME_PNG);
  if (checkOnly) {
    assert(fs.readFileSync(destination).equals(png), `${name} is stale`);
  } else {
    fs.writeFileSync(destination, png);
  }
}

function previewMask(image, exponent) {
  image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, i) {
    const half = image.bitmap.width / 2;
    if (
      Math.abs((x + 0.5 - half) / half) ** exponent +
        Math.abs((y + 0.5 - half) / half) ** exponent >
      1
    ) {
      this.bitmap.data[i + 3] = 0;
    }
  });
  return image;
}

async function main() {
  const master = await Jimp.read(
    path.join(directory, 'neon-stopwatch-master.png'),
  );
  const cutout = await Jimp.read(
    path.join(directory, 'neon-stopwatch-cutout.png'),
  );
  // Remove sub-4% alpha residue outside the generated extraction silhouette.
  cutout.scan(
    0,
    0,
    cutout.bitmap.width,
    cutout.bitmap.height,
    function (x, y, i) {
      if (this.bitmap.data[i + 3] <= 8) this.bitmap.data[i + 3] = 0;
    },
  );
  assert.equal(
    master.bitmap.width,
    master.bitmap.height,
    'Master must be square',
  );
  master.scan(
    0,
    0,
    master.bitmap.width,
    master.bitmap.height,
    function (x, y, i) {
      assert.equal(this.bitmap.data[i + 3], 255, 'iOS master must be opaque');
    },
  );
  const icon = master.clone().resize(size, size, Jimp.RESIZE_BICUBIC);
  await save('neon-stopwatch-icon.png', icon);
  await save(
    'neon-stopwatch-favicon.png',
    icon.clone().resize(48, 48, Jimp.RESIZE_BICUBIC),
  );

  const box = bounds(cutout);
  const subject = cutout.clone().crop(box.left, box.top, box.width, box.height);
  let radius = 0;
  subject.scan(0, 0, box.width, box.height, function (x, y, i) {
    if (this.bitmap.data[i + 3] > 0) {
      radius = Math.max(
        radius,
        Math.hypot(x - box.width / 2, y - box.height / 2),
      );
    }
  });
  // 64/108 diameter leaves margin inside Android's guaranteed 66/108 safe circle.
  subject.scale((size * 64) / (108 * 2 * radius), Jimp.RESIZE_BICUBIC);
  const foreground = new Jimp(size, size, 0x00000000);
  foreground.composite(
    subject,
    Math.round((size - subject.bitmap.width) / 2),
    Math.round((size - subject.bitmap.height) / 2),
  );
  foreground.scan(0, 0, size, size, function (x, y, i) {
    if (this.bitmap.data[i + 3] > 0) {
      assert(
        Math.hypot(x - size / 2, y - size / 2) <= (size * 66) / 216,
        'Adaptive foreground exceeds safe circle',
      );
    }
  });
  await save('neon-stopwatch-android-foreground.png', foreground);

  // Review sheet: iOS approximation, Android circle/squircle, favicon 48/32/16.
  const sheet = new Jimp(400, 120, 0xe5e7ebff);
  sheet.composite(previewMask(icon.clone().resize(96, 96), 5), 8, 8);
  // Launcher viewport is the central 72dp of the 108dp layer, excluding overscan.
  const viewport = Math.round((size * 72) / 108);
  const inset = Math.round((size - viewport) / 2);
  const adaptive = new Jimp(size, size, background)
    .composite(foreground, 0, 0)
    .crop(inset, inset, viewport, viewport);
  sheet.composite(adaptive.clone().resize(96, 96).circle(), 112, 8);
  sheet.composite(previewMask(adaptive.clone().resize(96, 96), 4), 216, 8);
  for (const [edge, x, y] of [
    [48, 328, 8],
    [32, 328, 64],
    [16, 368, 64],
  ]) {
    sheet.composite(icon.clone().resize(edge, edge, Jimp.RESIZE_BICUBIC), x, y);
  }
  await save('neon-stopwatch-previews.png', sheet);

  const config = JSON.parse(
    fs.readFileSync(path.join(root, 'app.json'), 'utf8'),
  ).expo;
  assert.equal(config.icon, './assets/images/neon-stopwatch-icon.png');
  assert.equal(
    config.ios.icon,
    config.icon,
    'iOS override must use the selected artwork',
  );
  assert.equal(
    config.android.adaptiveIcon.foregroundImage,
    './assets/images/neon-stopwatch-android-foreground.png',
  );
  assert.equal(config.android.adaptiveIcon.backgroundColor, '#030D18');
  assert.equal(
    config.web.favicon,
    './assets/images/neon-stopwatch-favicon.png',
  );
  for (const asset of [
    config.icon,
    config.ios.icon,
    config.android.adaptiveIcon.foregroundImage,
    config.web.favicon,
  ]) {
    assert(
      fs.existsSync(path.join(root, asset)),
      `Missing configured asset: ${asset}`,
    );
  }
  console.log(
    checkOnly
      ? 'App icon dimensions, alpha, safe circle, config paths and deterministic derivatives passed.'
      : 'Prepared app icons and preview sheet. Run again with --check to verify.',
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
