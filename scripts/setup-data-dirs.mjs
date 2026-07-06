/**
 * Creates on-disk data directories and migrates from legacy Docker named volumes
 * (lanka_uniform_db_data, lanka_uniform_wp_core) when present.
 *
 * Usage: node scripts/setup-data-dirs.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const ROOT = path.resolve('data');
const DIRS = {
  database: path.join(ROOT, 'database'),
  wordpressCore: path.join(ROOT, 'wordpress-core'),
  uploadsCustomerLogos: path.resolve('wp-content/uploads/customer-logos'),
};

const LEGACY_VOLUMES = {
  database: 'lanka_uniform_db_data',
  wordpressCore: 'lanka_uniform_wp_core',
};

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function isEmptyDir(dir) {
  if (!(await exists(dir))) return true;
  const entries = await fs.readdir(dir);
  return entries.every((name) => name === '.gitkeep');
}

async function dockerVolumeExists(name) {
  try {
    const { stdout } = await exec('docker', ['volume', 'inspect', name, '--format', '{{.Name}}']);
    return stdout.trim() === name;
  } catch {
    return false;
  }
}

async function copyFromVolume(volumeName, targetDir) {
  await fs.mkdir(targetDir, { recursive: true });
  console.log(`  Migrating volume ${volumeName} → ${path.relative(process.cwd(), targetDir)}/`);
  await exec('docker', [
    'run',
    '--rm',
    '-v',
    `${volumeName}:/from:ro`,
    '-v',
    `${targetDir}:/to`,
    'alpine:3.20',
    'sh',
    '-c',
    'cp -a /from/. /to/',
  ]);
}

async function ensureGitkeep(dir) {
  const keep = path.join(dir, '.gitkeep');
  if (!(await exists(keep))) {
    await fs.writeFile(keep, '');
  }
}

async function main() {
  console.log('Setting up on-disk data directories...\n');

  for (const [label, dir] of Object.entries(DIRS)) {
    await fs.mkdir(dir, { recursive: true });
    if (label !== 'uploadsCustomerLogos') {
      await ensureGitkeep(dir);
    }
    console.log(`  ✓ ${path.relative(process.cwd(), dir)}/`);
  }

  for (const [key, volume] of Object.entries(LEGACY_VOLUMES)) {
    const target = DIRS[key];
    if (!(await dockerVolumeExists(volume))) {
      console.log(`  = No legacy volume ${volume} (skip migration)`);
      continue;
    }
    if (!(await isEmptyDir(target))) {
      console.log(`  = ${path.relative(process.cwd(), target)}/ already has data (skip migration)`);
      continue;
    }
    await copyFromVolume(volume, target);
    console.log(`  ✓ Migrated ${volume}`);
  }

  console.log('\n=== Data directories ready ===');
  console.log('  data/database/        — MariaDB');
  console.log('  data/wordpress-core/  — WordPress core + wp-config');
  console.log('  wp-content/           — themes, plugins, uploads');
  console.log('\nStart stack: docker compose up -d');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
