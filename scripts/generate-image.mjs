/**
 * Generates an original still image via Google Gemini or OpenRouter and saves it
 * as .webp with sidecar .json metadata into the theme's generated assets folder.
 *
 * Prefers GOOGLE_API_KEY (direct Gemini API) when set; falls back to OpenRouter.
 *
 * Usage:
 *   node scripts/generate-image.mjs --name=homepage-hero --ratio=16:9 --resolution=2K --seed=1001 --prompt="..."
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parseArgs } from './lib.mjs';
import { buildImageIndex, imagePaths } from './image-paths.mjs';

const args = parseArgs();

if (!args.name || !args.prompt) {
  console.error('Usage: node scripts/generate-image.mjs --name=<slug> --prompt="..." [--ratio=16:9] [--resolution=2K] [--seed=123]');
  process.exit(1);
}

const googleApiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
const openRouterApiKey = process.env.OPENROUTER_API_KEY;
const imageModel = process.env.IMAGE_MODEL || 'gemini-3.1-flash-image';
const forceProvider = (process.env.IMAGE_PROVIDER || '').toLowerCase();

if (!googleApiKey && !openRouterApiKey) {
  console.error('Missing image API credentials. Set GOOGLE_API_KEY or OPENROUTER_API_KEY in .env');
  process.exit(1);
}

let provider = 'openrouter';
if (forceProvider === 'google' || forceProvider === 'openrouter') {
  provider = forceProvider;
} else if (googleApiKey) {
  provider = 'google';
}

if (provider === 'google' && !googleApiKey) {
  console.error('IMAGE_PROVIDER=google but GOOGLE_API_KEY is missing');
  process.exit(1);
}
if (provider === 'openrouter' && !openRouterApiKey) {
  console.error('IMAGE_PROVIDER=openrouter but OPENROUTER_API_KEY is missing');
  process.exit(1);
}
const name = String(args.name).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const ratio = args.ratio || '1:1';
const resolution = args.resolution || '2K';
const seed = args.seed !== undefined ? Number(args.seed) : undefined;

const banned = /logo|watermark|trademark|uniformbucket/i;
if (banned.test(args.prompt) && !/no logos?|no watermark/i.test(args.prompt)) {
  console.error('Prompt appears to request logos/watermarks/brand marks. Refusing to generate.');
  process.exit(1);
}

const fullPrompt =
  `${args.prompt.trim()} ` +
  `Aspect ratio ${ratio}, ${resolution} resolution, photorealistic, no logos, no readable text, no watermarks, no brand marks.`;

function googleModelId() {
  return imageModel.replace(/^google\//, '').replace(/-preview$/, '') || 'gemini-3.1-flash-image';
}

function extractInlineImageBuffer(candidate) {
  const parts = candidate?.content?.parts || [];
  for (const part of parts) {
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) {
      return Buffer.from(inline.data, 'base64');
    }
  }
  return null;
}

async function generateViaGoogle(attempt = 1) {
  const model = googleModelId();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const body = {
    contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
    generationConfig: {
      responseModalities: ['IMAGE'],
    },
  };

  if (seed !== undefined && !Number.isNaN(seed)) {
    body.generationConfig.seed = seed;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': googleApiKey,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();
  if (res.status === 429 && attempt < 5) {
    const waitMs = attempt * 15000;
    console.warn(`Google rate limit — waiting ${waitMs / 1000}s (attempt ${attempt}/4)...`);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    return generateViaGoogle(attempt + 1);
  }

  if (!res.ok) {
    throw new Error(`Google Gemini error (${res.status}): ${json?.error?.message || 'unknown error'}`);
  }

  for (const candidate of json.candidates || []) {
    const buffer = extractInlineImageBuffer(candidate);
    if (buffer) return buffer;
  }

  throw new Error(`Model returned no image. Text response: ${String(json.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text || '').slice(0, 200)}`);
}

async function generateViaOpenRouter() {
  const body = {
    model: imageModel,
    messages: [{ role: 'user', content: fullPrompt }],
    modalities: ['image', 'text'],
  };
  if (seed !== undefined && !Number.isNaN(seed)) body.seed = seed;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${openRouterApiKey}`,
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
  if (match) {
    return Buffer.from(match[2], 'base64');
  }

  const imgRes = await fetch(dataUrl);
  if (!imgRes.ok) throw new Error(`Failed to download generated image (${imgRes.status})`);
  return Buffer.from(await imgRes.arrayBuffer());
}

async function generate() {
  if (provider === 'google') {
    try {
      return await generateViaGoogle();
    } catch (err) {
      if (openRouterApiKey && /\(429\)|quota|rate limit/i.test(err.message)) {
        console.warn(`Google quota/rate limit hit, falling back to OpenRouter...`);
        return generateViaOpenRouter();
      }
      throw err;
    }
  }
  return generateViaOpenRouter();
}

try {
  const index = await buildImageIndex();
  const paths = imagePaths(name, index);
  await fs.mkdir(paths.dir, { recursive: true });
  const modelLabel = provider === 'google' ? googleModelId() : imageModel;
  console.log(`Generating "${name}" (${ratio}, ${resolution}) via ${provider} / ${modelLabel}...`);

  const raw = await generate();
  const webp = await sharp(raw).webp({ quality: 88 }).toBuffer();
  const info = await sharp(webp).metadata();

  const filePath = paths.webp;
  const metaPath = paths.json;

  await fs.writeFile(filePath, webp);
  await fs.writeFile(
    metaPath,
    JSON.stringify(
      {
        filename: `${name}.webp`,
        provider,
        model: modelLabel,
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
