/**
 * Generate product images from product-seed.json with concurrency and retries.
 * Usage: node scripts/generate-product-images.mjs [--only-new]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildImageIndex, imagePaths, resolveExistingImage } from './image-paths.mjs';

const exec = promisify(execFile);
const CONCURRENCY = 3;
const MAX_RETRIES = 3;
const MIN_BYTES = 20 * 1024;

const EXISTING_SKUS = new Set([
  'UNLK-CRP-001', 'UNLK-CRP-002', 'UNLK-CRP-003', 'UNLK-HTL-001', 'UNLK-HTL-002',
  'UNLK-HTL-003', 'UNLK-MED-001', 'UNLK-MED-002', 'UNLK-SPA-001', 'UNLK-SPA-002',
  'UNLK-IND-001', 'UNLK-IND-002', 'UNLK-SEC-001', 'UNLK-SCH-001', 'UNLK-TSH-001', 'UNLK-TSH-002',
]);

const onlyNew = process.argv.includes('--only-new');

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

async function generateOne(product, index, attempt = 1) {
  const { image, image_prompt: prompt } = product;
  if (await fileOk(image, index)) {
    console.log(`  = ${image} already exists`);
    return { image, ok: true, skipped: true };
  }
  try {
    console.log(`  → ${image} (attempt ${attempt})...`);
    await exec('node', [
      'scripts/generate-image.mjs',
      `--name=${image}`,
      '--ratio=4:5',
      '--resolution=2K',
      `--prompt=${prompt}`,
    ], { maxBuffer: 20 * 1024 * 1024 });
    if (!(await fileOk(image, index))) throw new Error('file missing or too small after generation');
    console.log(`  ✓ ${imagePaths(image, index).webp}`);
    return { image, ok: true, skipped: false };
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      console.warn(`  ! ${image} failed: ${err.message} — retrying`);
      return generateOne(product, index, attempt + 1);
    }
    console.error(`  ✗ ${image} failed after ${MAX_RETRIES} attempts: ${err.message}`);
    return { image, ok: false, error: err.message };
  }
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

const index = await buildImageIndex();
const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));
const products = onlyNew
  ? seed.products.filter((p) => !EXISTING_SKUS.has(p.sku))
  : seed.products;

console.log(`Generating images for ${products.length} products (concurrency ${CONCURRENCY})...`);
const results = await runPool(products, (product) => generateOne(product, index));

const ok = results.filter((r) => r.ok);
const failed = results.filter((r) => !r.ok);
const generated = ok.filter((r) => !r.skipped);

console.log(`\n=== Image generation summary ===`);
console.log(`Generated: ${generated.length}`);
console.log(`Skipped (existing): ${ok.length - generated.length}`);
console.log(`Failed: ${failed.length}`);
if (failed.length) {
  for (const f of failed) console.log(`  ! ${f.image}: ${f.error}`);
  process.exit(1);
}
