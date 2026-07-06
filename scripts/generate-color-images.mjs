/**
 * Generate per-color product images, upload to WordPress, and save URLs on each product.
 *
 * Usage:
 *   node scripts/generate-color-images.mjs [--limit=5] [--sku=UNLK-CRP-001] [--dry-run]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { wcFetch, requireEnv } from './lib.mjs';
import { uploadMedia } from './upload-media.mjs';
import { buildImageIndex, colorSlug, imagePaths, resolveExistingImage } from './image-paths.mjs';

const exec = promisify(execFile);
const CONCURRENCY = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY ? 1 : 2;
const GENERATION_DELAY_MS = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY ? 8000 : 0;
const MAX_RETRIES = 3;
const MIN_BYTES = 20 * 1024;

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET', 'WP_USERNAME', 'WP_APP_PASSWORD');

const COLOR_PATTERN =
  /\b(sky[- ]blue|navy blue|navy|white|charcoal|black|teal|sage green|burgundy|ceil blue|maroon|red|royal blue|fluorescent yellow|espresso brown|stone|black check|lilac|sand|surgical green|mint green|blush pink|hi-vis orange|khaki|silver gray)\b/gi;

function parseArgs() {
  const args = { limit: 0, sku: '', dryRun: false };
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--limit=')) args.limit = Number(arg.split('=')[1]) || 0;
    if (arg.startsWith('--sku=')) args.sku = arg.split('=')[1];
    if (arg === '--dry-run') args.dryRun = true;
  }
  return args;
}

function promptForColor(basePrompt, colorName) {
  const lower = colorName.toLowerCase();
  if (COLOR_PATTERN.test(basePrompt)) {
    COLOR_PATTERN.lastIndex = 0;
    return basePrompt.replace(COLOR_PATTERN, lower);
  }
  return `${basePrompt.replace(/\.\s*$/, '')}, garment color is ${colorName}.`;
}

async function fileOk(imageName, index) {
  const resolved = await resolveExistingImage(imageName, index);
  if (!resolved) return false;
  try {
    const stat = await fs.stat(resolved);
    return stat.size >= MIN_BYTES;
  } catch {
    return false;
  }
}

async function generateOne(imageName, prompt, index, attempt = 1) {
  if (await fileOk(imageName, index)) {
    return { ok: true, skipped: true };
  }
  try {
    await exec('node', [
      'scripts/generate-image.mjs',
      `--name=${imageName}`,
      '--ratio=4:5',
      '--resolution=2K',
      `--prompt=${prompt}`,
    ], { maxBuffer: 20 * 1024 * 1024 });
    if (!(await fileOk(imageName, index))) throw new Error('file missing or too small');
    return { ok: true, skipped: false };
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      return generateOne(imageName, prompt, index, attempt + 1);
    }
    return { ok: false, error: err.message };
  }
}

async function getProductBySku(sku) {
  const { data } = await wcFetch('/products', { query: { sku, per_page: 1 } });
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function getColorImagesMeta(product) {
  const row = (product.meta_data || []).find((m) => m.key === '_uniform_lk_color_images');
  if (!row?.value) return {};
  if (typeof row.value === 'object') return row.value;
  try {
    return JSON.parse(row.value);
  } catch {
    return {};
  }
}

async function saveColorImagesMeta(productId, colorImages, product) {
  const meta = (product.meta_data || []).filter((m) => m.key !== '_uniform_lk_color_images');
  meta.push({ key: '_uniform_lk_color_images', value: JSON.stringify(colorImages) });
  await wcFetch(`/products/${productId}`, {
    method: 'PUT',
    body: { meta_data: meta },
  });
}

async function runPool(items, worker) {
  const results = [];
  let i = 0;
  async function next() {
    const idx = i++;
    if (idx >= items.length) return;
    results[idx] = await worker(items[idx]);
    await next();
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => next()));
  return results;
}

const args = parseArgs();
const index = await buildImageIndex();
const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));
let products = seed.products.filter((p) => Array.isArray(p.colors) && p.colors.length > 0);
if (args.sku) products = products.filter((p) => p.sku === args.sku);
if (args.limit > 0) products = products.slice(0, args.limit);

console.log(`Color images: ${products.length} products (concurrency ${CONCURRENCY})${args.dryRun ? ' [dry-run]' : ''}`);

const uploadCache = new Map();
let generated = 0;
let skipped = 0;
let failed = 0;

for (const product of products) {
  const wcProduct = await getProductBySku(product.sku);
  if (!wcProduct) {
    console.warn(`  ! ${product.sku}: product not found in WooCommerce`);
    failed += 1;
    continue;
  }

  const existing = await getColorImagesMeta(wcProduct);
  const colorImages = { ...existing };
  let changed = false;

  for (const colorName of product.colors) {
    const slug = colorSlug(colorName);
    if (colorImages[slug]) {
      skipped += 1;
      continue;
    }

    const imageName = `${product.image}-color-${slug}`;
    const prompt = promptForColor(product.image_prompt, colorName);

    console.log(`  → ${product.sku} / ${colorName} (${imageName})`);
    if (args.dryRun) {
      console.log(`    prompt: ${prompt.slice(0, 120)}...`);
      continue;
    }

    const result = await generateOne(imageName, prompt, index);
    if (GENERATION_DELAY_MS > 0) {
      await new Promise((resolve) => setTimeout(resolve, GENERATION_DELAY_MS));
    }
    if (!result.ok) {
      console.error(`    ✗ ${result.error}`);
      failed += 1;
      continue;
    }

    const imagePath = imagePaths(imageName, index).webp;
    if (!uploadCache.has(imagePath)) {
      uploadCache.set(
        imagePath,
        await uploadMedia({
          file: imagePath,
          title: `${product.name} — ${colorName}`,
          alt: `${product.name} in ${colorName} — professional uniform, Sri Lanka`,
        })
      );
    }

    colorImages[slug] = uploadCache.get(imagePath).source_url;
    changed = true;
    generated += 1;
    console.log(`    ✓ ${colorImages[slug]}`);
  }

  if (changed && !args.dryRun) {
    await saveColorImagesMeta(wcProduct.id, colorImages, wcProduct);
    console.log(`  = Saved ${Object.keys(colorImages).length} color images on ${product.sku}`);
  }
}

console.log('\n=== Color image generation complete ===');
console.log(`  Generated: ${generated}`);
console.log(`  Skipped (already set): ${skipped}`);
console.log(`  Failed: ${failed}`);
