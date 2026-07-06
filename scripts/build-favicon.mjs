/**
 * Build favicon assets from the source logo PNG.
 *
 * Usage: node scripts/build-favicon.mjs [source.png]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2]
  || path.resolve('.cursor/projects/Users-manikya-Documents-Manikya-uniformlk/assets/favion-uniform-e5c687af-9890-4323-8841-4407b0ee3e75.png');
const OUT = path.resolve('wp-content/themes/uniform-lk/assets/images/favicon');
const NAVY = { r: 13, g: 27, b: 49, alpha: 255 }; // --navy-deep

async function replaceBlackWithNavy(image) {
  const { data, info } = await image
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r < 24 && g < 24 && b < 24) {
      data[i] = NAVY.r;
      data[i + 1] = NAVY.g;
      data[i + 2] = NAVY.b;
      data[i + 3] = 255;
    }
  }

  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

async function buildMaster() {
  const trimmed = await replaceBlackWithNavy(
    sharp(SRC).trim({ threshold: 8 })
  );

  const meta = await trimmed.metadata();
  const side = Math.max(meta.width, meta.height);
  const pad = Math.round(side * 0.08);

  return trimmed
    .resize({
      width: side,
      height: side,
      fit: 'contain',
      background: NAVY,
    })
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: NAVY,
    })
    .sharpen({ sigma: 0.6 });
}

async function writePng(master, size, name) {
  const out = path.join(OUT, name);
  await master
    .clone()
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toFile(out);
  return out;
}

await fs.mkdir(OUT, { recursive: true });
const master = await buildMaster();

const files = [
  await writePng(master, 512, 'icon-512.png'),
  await writePng(master, 180, 'apple-touch-icon.png'),
  await writePng(master, 32, 'favicon-32x32.png'),
  await writePng(master, 16, 'favicon-16x16.png'),
];

// Default favicon (32px) for broad compatibility.
await fs.copyFile(path.join(OUT, 'favicon-32x32.png'), path.join(OUT, 'favicon.png'));

console.log('Favicon assets written:');
for (const f of files) {
  const stat = await fs.stat(f);
  console.log(`  ${path.relative(process.cwd(), f)} (${stat.size} bytes)`);
}
