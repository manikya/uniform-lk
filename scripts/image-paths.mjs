/**
 * Canonical paths for generated theme images.
 *
 * Layout:
 *   assets/generated/images/
 *     site/                         — homepage, about, banners
 *     categories/                   — category hero tiles
 *     products/{subcategory}/       — base product shots
 *     products/{subcategory}/colors/ — per-color variants
 */
import fs from 'node:fs/promises';
import path from 'node:path';

export const IMAGES_ROOT = path.resolve('wp-content/themes/uniform-lk/assets/generated/images');

export function colorSlug(name) {
  return name.toLowerCase().trim().replace(/\s+/g, '-');
}

/** @typedef {{ kind: 'site'|'category'|'product'|'color', subcategory?: string, folder?: string }} ImageEntry */

/**
 * @returns {Promise<Map<string, ImageEntry>>}
 */
export async function buildImageIndex() {
  const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));
  const site = JSON.parse(await fs.readFile('prompts/image-prompts.json', 'utf8'));
  /** @type {Map<string, ImageEntry>} */
  const index = new Map();

  for (const product of seed.products) {
    index.set(product.image, { kind: 'product', subcategory: product.subcategory });
    for (const color of product.colors || []) {
      index.set(`${product.image}-color-${colorSlug(color)}`, {
        kind: 'color',
        subcategory: product.subcategory,
      });
    }
  }

  for (const img of site.images) {
    const folder = img.name.startsWith('category-') ? 'categories' : 'site';
    index.set(img.name, { kind: folder === 'categories' ? 'category' : 'site', folder });
  }

  return index;
}

/**
 * @param {string} name Image basename without extension.
 * @param {Map<string, ImageEntry>} [index]
 */
export function imagePaths(name, index) {
  const entry = index?.get(name);
  if (entry?.kind === 'product') {
    const dir = path.join(IMAGES_ROOT, 'products', entry.subcategory);
    return {
      dir,
      webp: path.join(dir, `${name}.webp`),
      json: path.join(dir, `${name}.json`),
      urlPath: `assets/generated/images/products/${entry.subcategory}/${name}.webp`,
    };
  }

  if (entry?.kind === 'color') {
    const dir = path.join(IMAGES_ROOT, 'products', entry.subcategory, 'colors');
    return {
      dir,
      webp: path.join(dir, `${name}.webp`),
      json: path.join(dir, `${name}.json`),
      urlPath: `assets/generated/images/products/${entry.subcategory}/colors/${name}.webp`,
    };
  }

  if (entry?.kind === 'category') {
    const dir = path.join(IMAGES_ROOT, 'categories');
    return {
      dir,
      webp: path.join(dir, `${name}.webp`),
      json: path.join(dir, `${name}.json`),
      urlPath: `assets/generated/images/categories/${name}.webp`,
    };
  }

  if (entry?.kind === 'site') {
    const dir = path.join(IMAGES_ROOT, 'site');
    return {
      dir,
      webp: path.join(dir, `${name}.webp`),
      json: path.join(dir, `${name}.json`),
      urlPath: `assets/generated/images/site/${name}.webp`,
    };
  }

  // Heuristic fallback for unknown names.
  if (name.startsWith('category-')) {
    const dir = path.join(IMAGES_ROOT, 'categories');
    return { dir, webp: path.join(dir, `${name}.webp`), json: path.join(dir, `${name}.json`), urlPath: `assets/generated/images/categories/${name}.webp` };
  }

  const dir = path.join(IMAGES_ROOT, 'site');
  return { dir, webp: path.join(dir, `${name}.webp`), json: path.join(dir, `${name}.json`), urlPath: `assets/generated/images/site/${name}.webp` };
}

/**
 * Resolve a legacy flat path or an organized path.
 * @param {string} name
 * @param {Map<string, ImageEntry>} index
 */
export async function resolveExistingImage(name, index) {
  const organized = imagePaths(name, index);
  try {
    await fs.access(organized.webp);
    return organized.webp;
  } catch {
    // Legacy flat layout.
  }

  const legacy = path.join(IMAGES_ROOT, `${name}.webp`);
  try {
    await fs.access(legacy);
    return legacy;
  } catch {
    return null;
  }
}

/**
 * Public URL path (web root) for a theme image.
 * @param {string} name
 * @param {Map<string, ImageEntry>} index
 */
export function publicImagePath(name, index) {
  return '/' + imagePaths(name, index).urlPath.replace(/^assets\//, 'wp-content/themes/uniform-lk/assets/');
}
