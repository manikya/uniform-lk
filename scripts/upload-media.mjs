/**
 * Uploads a local file to the WordPress media library via the REST API
 * using Application Password Basic Auth.
 *
 * Usage:
 *   npm run upload:media -- --file=path/to/img.webp --title="Hero" --alt="Neon hero"
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs, requireEnv, wpFetch } from './lib.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

const MIME_TYPES = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

/** Upload a file and return { id, source_url, title }. Reusable by other scripts. */
export async function uploadMedia({ file, title, alt }) {
  const filePath = path.resolve(file);
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime) throw new Error(`Unsupported file type "${ext}"`);

  const data = await fs.readFile(filePath);
  const filename = path.basename(filePath);

  const media = await wpFetch('/wp/v2/media', {
    method: 'POST',
    body: data,
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });

  const update = {};
  if (title) update.title = title;
  if (alt) update.alt_text = alt;
  if (Object.keys(update).length) {
    await wpFetch(`/wp/v2/media/${media.id}`, { method: 'POST', body: update });
  }

  return {
    id: media.id,
    source_url: media.source_url,
    title: title || media.title?.rendered || filename,
  };
}

// CLI entry point
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve('scripts/upload-media.mjs')) {
  const args = parseArgs();
  if (!args.file) {
    console.error('Usage: npm run upload:media -- --file=<path> [--title="..."] [--alt="..."]');
    process.exit(1);
  }
  try {
    const result = await uploadMedia({ file: args.file, title: args.title, alt: args.alt });
    console.log('Upload OK');
    console.log(`  Media ID: ${result.id}`);
    console.log(`  URL: ${result.source_url}`);
    console.log(`  Title: ${result.title}`);
  } catch (err) {
    console.error(`Upload failed: ${err.message}`);
    process.exit(1);
  }
}
