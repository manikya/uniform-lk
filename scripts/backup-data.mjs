/**
 * Creates a timestamped backup tarball of database files and media uploads.
 *
 * Usage: node scripts/backup-data.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const backupDir = path.resolve('data/backups');
const archive = path.join(backupDir, `uniformlk-${stamp}.tar.gz`);

const inputs = ['data/database', 'data/wordpress-core', 'wp-content/uploads'].filter(Boolean);

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  await fs.mkdir(backupDir, { recursive: true });

  const paths = [];
  for (const rel of inputs) {
    if (await exists(rel)) paths.push(rel);
  }

  if (!paths.length) {
    console.error('Nothing to back up. Run npm run setup:data and start the stack first.');
    process.exit(1);
  }

  console.log(`Creating ${path.relative(process.cwd(), archive)}...`);
  await exec('tar', ['-czf', archive, ...paths], { maxBuffer: 20 * 1024 * 1024 });

  const stat = await fs.stat(archive);
  console.log(`Saved ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  ${archive}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
