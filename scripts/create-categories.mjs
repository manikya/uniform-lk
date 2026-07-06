/**
 * Creates WooCommerce product categories from prompts/product-seed.json.
 * Skips categories that already exist (matched by slug).
 *
 * Usage: npm run seed:categories
 */
import fs from 'node:fs/promises';
import { wcFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

/** Fetch all product categories (paginated). */
async function fetchAllCategories() {
  const all = [];
  let page = 1;
  while (true) {
    const { data } = await wcFetch('/products/categories', { query: { per_page: 100, page } });
    if (!Array.isArray(data) || !data.length) break;
    all.push(...data);
    if (data.length < 100) break;
    page++;
  }
  return all;
}

/** Ensure all seed categories exist; returns a slug -> id map. Reusable. */
export async function ensureCategories(categories) {
  const existing = await fetchAllCategories();
  const bySlug = new Map(existing.map((c) => [c.slug, c]));
  const result = {};
  let created = 0;

  const parents = categories.filter((c) => !c.parent);
  const children = categories.filter((c) => c.parent);

  for (const cat of parents) {
    const found = bySlug.get(cat.slug);
    if (found) {
      result[cat.slug] = found.id;
      continue;
    }
    const { data } = await wcFetch('/products/categories', {
      method: 'POST',
      body: { name: cat.name, slug: cat.slug, description: cat.description || '' },
    });
    result[cat.slug] = data.id;
    bySlug.set(cat.slug, data);
    created++;
    console.log(`  + Created category "${cat.name}" (id ${data.id})`);
  }

  for (const cat of children) {
    const found = bySlug.get(cat.slug);
    if (found) {
      result[cat.slug] = found.id;
      continue;
    }
    const parentId = result[cat.parent];
    if (!parentId) {
      throw new Error(`Parent category "${cat.parent}" not found for "${cat.slug}"`);
    }
    const { data } = await wcFetch('/products/categories', {
      method: 'POST',
      body: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        parent: parentId,
      },
    });
    result[cat.slug] = data.id;
    bySlug.set(cat.slug, data);
    created++;
    console.log(`  + Created subcategory "${cat.name}" under ${cat.parent} (id ${data.id})`);
  }

  console.log(`Categories ready: ${categories.length} total, ${created} created, ${categories.length - created} already existed.`);
  return result;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));
    await ensureCategories(seed.categories);
  } catch (err) {
    console.error(`Category seeding failed: ${err.message}`);
    process.exit(1);
  }
}
