/**
 * Batch-generates every site image (prompts/image-prompts.json) and every
 * product image (prompts/product-seed.json) that doesn't exist yet.
 * Skips files already present, so it is safe to re-run.
 *
 * Usage: node scripts/generate-all-images.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildImageIndex, imagePaths } from './image-paths.mjs';

const exec = promisify(execFile);

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

const index = await buildImageIndex();
const jobs = [];

const site = JSON.parse(await fs.readFile('prompts/image-prompts.json', 'utf8'));
for (const img of site.images) {
  jobs.push({
    name: img.name,
    ratio: img.ratio || '1:1',
    seed: img.seed,
    prompt: `${img.prompt}. ${site.style_suffix}`,
  });
}

const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));
const seen = new Set();
for (const p of seed.products) {
  if (seen.has(p.image)) continue;
  seen.add(p.image);
  jobs.push({ name: p.image, ratio: '4:5', prompt: p.image_prompt });
}

let ok = 0, skipped = 0, failed = 0;
for (const job of jobs) {
  const file = imagePaths(job.name, index).webp;
  if (await exists(file)) { skipped++; console.log(`= skip ${job.name}`); continue; }
  const args = [
    'scripts/generate-image.mjs',
    `--name=${job.name}`,
    `--ratio=${job.ratio}`,
    '--resolution=2K',
    `--prompt=${job.prompt}`,
  ];
  if (job.seed !== undefined) args.push(`--seed=${job.seed}`);

  let attempts = 0;
  while (attempts < 3) {
    attempts++;
    try {
      await exec('node', args, { timeout: 180000 });
      console.log(`+ generated ${job.name}`);
      ok++;
      break;
    } catch (err) {
      console.error(`! attempt ${attempts} failed for ${job.name}: ${String(err.stderr || err.message).trim().slice(0, 200)}`);
      if (attempts >= 3) failed++;
      else await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

console.log(`\nDone. generated=${ok} skipped=${skipped} failed=${failed} of ${jobs.length}`);
process.exit(failed ? 1 : 0);
