/**
 * Seeds WooCommerce products from prompts/product-seed.json.
 *
 * Pipeline per product:
 *   1. Ensure categories exist
 *   2. Generate the product image locally if missing (via generate-image.mjs)
 *   3. Upload the image to the WordPress media library
 *   4. Create the product via the WooCommerce REST API (skip if SKU exists)
 *
 * Usage: npm run seed:products
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { wcFetch, requireEnv } from './lib.mjs';
import { ensureCategories } from './create-categories.mjs';
import { uploadMedia } from './upload-media.mjs';
import { buildImageIndex, imagePaths, resolveExistingImage } from './image-paths.mjs';

const exec = promisify(execFile);

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET', 'WP_USERNAME', 'WP_APP_PASSWORD');

async function fileExists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function skuExists(sku) {
  const { data } = await wcFetch('/products', { query: { sku } });
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

/** Build WooCommerce category assignments: parent + subcategory + extras. */
function buildProductCategories(product, idByName, categoryIds) {
  const seen = new Set();
  const categories = [];

  const add = (id) => {
    if (id && !seen.has(id)) {
      seen.add(id);
      categories.push({ id });
    }
  };

  add(idByName[product.category]);
  if (product.subcategory) add(categoryIds[product.subcategory]);
  for (const slug of product.extra_subcategories || []) add(categoryIds[slug]);
  for (const name of product.extra_categories || []) add(idByName[name]);

  return categories;
}

/** Generate image locally if not already present, then return its path. */
async function ensureImage(product, index) {
  const imagePath = imagePaths(product.image, index).webp;
  if (await resolveExistingImage(product.image, index)) {
    return imagePaths(product.image, index).webp;
  }

  console.log(`  Generating missing image "${product.image}"...`);
  await exec('node', [
    'scripts/generate-image.mjs',
    `--name=${product.image}`,
    '--ratio=4:5',
    '--resolution=2K',
    `--prompt=${product.image_prompt}`,
  ]);
  if (!(await fileExists(imagePath))) throw new Error(`Image generation did not produce ${imagePath}`);
  return imagePath;
}

// Cache uploads so shared images are only uploaded once per run.
const uploadCache = new Map();

async function ensureUploaded(imagePath, product) {
  if (uploadCache.has(imagePath)) return uploadCache.get(imagePath);
  const media = await uploadMedia({
    file: imagePath,
    title: product.name,
    alt: `${product.name} — professional uniform, Sri Lanka`,
  });
  uploadCache.set(imagePath, media);
  return media;
}

try {
  const index = await buildImageIndex();
  const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));

  console.log('Ensuring categories...');
  const categoryIds = await ensureCategories(seed.categories);
  const idByName = {};
  for (const c of seed.categories) idByName[c.name] = categoryIds[c.slug];

  const summary = { created: [], skipped: [], updated: [], failed: [] };

  for (const product of seed.products) {
    try {
      const categories = buildProductCategories(product, idByName, categoryIds);
      const existing = await skuExists(product.sku);
      if (existing) {
        await wcFetch(`/products/${existing.id}`, {
          method: 'PUT',
          body: { categories },
        });
        summary.updated.push(`${product.sku} ${product.name} (categories updated, id ${existing.id})`);
        continue;
      }

      console.log(`Creating ${product.sku} — ${product.name}`);
      const imagePath = await ensureImage(product, index);
      const media = await ensureUploaded(imagePath, product);

      const body = {
        name: product.name,
        slug: product.slug,
        type: 'simple',
        sku: product.sku,
        regular_price: String(product.regular_price),
        short_description: product.short_description,
        description: product.description,
        manage_stock: true,
        stock_quantity: product.stock_quantity,
        categories,
        tags: (product.tags || []).map((t) => ({ name: t })),
        images: [{ id: media.id }],
        status: 'publish',
      };
      if (product.sale_price) body.sale_price = String(product.sale_price);

      const { data } = await wcFetch('/products', { method: 'POST', body });
      summary.created.push(`${product.sku} ${product.name} (id ${data.id})`);
    } catch (err) {
      summary.failed.push(`${product.sku} ${product.name}: ${err.message}`);
    }
  }

  console.log('\n=== Seed summary ===');
  console.log(`Created (${summary.created.length}):`);
  for (const line of summary.created) console.log(`  + ${line}`);
  if (summary.updated.length) {
    console.log(`Updated (${summary.updated.length}):`);
    for (const line of summary.updated) console.log(`  ~ ${line}`);
  }
  if (summary.failed.length) {
    console.log(`Failed (${summary.failed.length}):`);
    for (const line of summary.failed) console.log(`  ! ${line}`);
    process.exit(1);
  }
} catch (err) {
  console.error(`Product seeding failed: ${err.message}`);
  process.exit(1);
}
