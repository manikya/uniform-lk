/**
 * Moves flat generated images into organized folders (site/, categories/, products/).
 *
 * Usage: node scripts/organize-product-images.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { IMAGES_ROOT, buildImageIndex, imagePaths } from './image-paths.mjs';

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function moveIfPresent(from, to) {
  if (!(await exists(from))) return false;
  if (from === to) return false;
  await fs.mkdir(path.dirname(to), { recursive: true });
  if (await exists(to)) await fs.unlink(to);
  await fs.rename(from, to);
  return true;
}

async function main() {
  const index = await buildImageIndex();
  let moved = 0;
  let skipped = 0;

  const entries = await fs.readdir(IMAGES_ROOT, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith('.webp') && !entry.name.endsWith('.json')) continue;

    const ext = path.extname(entry.name);
    const name = path.basename(entry.name, ext);
    const from = path.join(IMAGES_ROOT, entry.name);
    const target = imagePaths(name, index);
    const to = ext === '.webp' ? target.webp : target.json;

    if (await moveIfPresent(from, to)) {
      moved += 1;
      console.log(`  → ${path.relative(IMAGES_ROOT, to)}`);
    } else {
      skipped += 1;
    }
  }

  console.log('\n=== Image organization complete ===');
  console.log(`  Moved: ${moved}`);
  console.log(`  Skipped: ${skipped}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
