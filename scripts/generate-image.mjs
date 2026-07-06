/**
 * Generates an original still image via the OpenRouter image API and saves it
 * as .webp with sidecar .json metadata into the theme's generated assets folder.
 *
 * Usage:
 *   npm run gen:image -- --name=homepage-hero --ratio=16:9 --resolution=2K --seed=1001 --prompt="..."
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parseArgs, requireEnv } from './lib.mjs';

const OUT_DIR = path.resolve('wp-content/themes/uniform-lk/assets/generated/images');

const { OPENROUTER_API_KEY, IMAGE_MODEL } = requireEnv('OPENROUTER_API_KEY', 'IMAGE_MODEL');
const args = parseArgs();

if (!args.name || !args.prompt) {
  console.error('Usage: npm run gen:image -- --name=<slug> --prompt="..." [--ratio=16:9] [--resolution=2K] [--seed=123]');
  process.exit(1);
}

const name = String(args.name).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const ratio = args.ratio || '1:1';
const resolution = args.resolution || '2K';
const seed = args.seed !== undefined ? Number(args.seed) : undefined;

// Safety: keep every generated asset original.
const banned = /logo|watermark|trademark|uniformbucket/i;
if (banned.test(args.prompt) && !/no logos?|no watermark/i.test(args.prompt)) {
  console.error('Prompt appears to request logos/watermarks/brand marks. Refusing to generate.');
  process.exit(1);
}

const fullPrompt =
  `${args.prompt.trim()} ` +
  `Aspect ratio ${ratio}, ${resolution} resolution, photorealistic, no logos, no readable text, no watermarks, no brand marks.`;

async function generate() {
  const body = {
    model: IMAGE_MODEL,
    messages: [{ role: 'user', content: fullPrompt }],
    modalities: ['image', 'text'],
  };
  if (seed !== undefined && !Number.isNaN(seed)) body.seed = seed;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(`OpenRouter error (${res.status}): ${json?.error?.message || 'unknown error'}`);
  }

  const images = json.choices?.[0]?.message?.images;
  if (!images?.length) {
    throw new Error(`Model returned no image. Text response: ${String(json.choices?.[0]?.message?.content || '').slice(0, 200)}`);
  }

  const dataUrl = images[0].image_url?.url || images[0].url;
  const match = /^data:image\/(\w+);base64,(.+)$/s.exec(dataUrl);
  let buffer;
  if (match) {
    buffer = Buffer.from(match[2], 'base64');
  } else {
    // Some providers return a hosted URL instead of a data URL.
    const imgRes = await fetch(dataUrl);
    if (!imgRes.ok) throw new Error(`Failed to download generated image (${imgRes.status})`);
    buffer = Buffer.from(await imgRes.arrayBuffer());
  }
  return buffer;
}

try {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`Generating "${name}" (${ratio}, ${resolution}) with ${IMAGE_MODEL}...`);

  const raw = await generate();
  const webp = await sharp(raw).webp({ quality: 88 }).toBuffer();
  const info = await sharp(webp).metadata();

  const filePath = path.join(OUT_DIR, `${name}.webp`);
  const metaPath = path.join(OUT_DIR, `${name}.json`);

  await fs.writeFile(filePath, webp);
  await fs.writeFile(
    metaPath,
    JSON.stringify(
      {
        filename: `${name}.webp`,
        model: IMAGE_MODEL,
        prompt: args.prompt.trim(),
        ratio,
        resolution,
        seed: seed ?? null,
        width: info.width,
        height: info.height,
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );

  console.log(`Saved ${path.relative(process.cwd(), filePath)} (${info.width}x${info.height}, ${(webp.length / 1024).toFixed(0)} KB)`);
} catch (err) {
  console.error(`Image generation failed: ${err.message}`);
  process.exit(1);
}
