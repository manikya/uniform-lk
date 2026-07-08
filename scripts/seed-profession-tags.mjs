/**
 * Creates profession product tags and assigns them to catalog SKUs.
 *
 * Usage: node scripts/seed-profession-tags.mjs
 */
import { wcFetch, requireEnv } from './lib.mjs';
import { PROFESSION_TAGS } from './profession-tags.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

async function ensureTag(tagDef) {
  const { data: found } = await wcFetch('/products/tags', { query: { slug: tagDef.slug, per_page: 1 } });
  if (found.length) {
    console.log(`  = Tag "${tagDef.name}" already exists (id ${found[0].id})`);
    return found[0];
  }

  const { data } = await wcFetch('/products/tags', {
    method: 'POST',
    body: { name: tagDef.name, slug: tagDef.slug },
  });
  console.log(`  + Created tag "${tagDef.name}" (id ${data.id})`);
  return data;
}

async function fetchProductBySku(sku) {
  const { data } = await wcFetch('/products', { query: { sku, per_page: 1 } });
  return data[0] ?? null;
}

async function main() {
  console.log('Ensuring profession tags...');
  const tagBySlug = {};
  for (const tagDef of PROFESSION_TAGS) {
    tagBySlug[tagDef.slug] = await ensureTag(tagDef);
  }

  console.log('\nAssigning tags to products...');
  const skuToTagIds = new Map();
  for (const tagDef of PROFESSION_TAGS) {
    for (const sku of tagDef.skus) {
      if (!skuToTagIds.has(sku)) skuToTagIds.set(sku, []);
      skuToTagIds.get(sku).push(tagBySlug[tagDef.slug].id);
    }
  }

  let updated = 0;
  for (const [sku, tagIds] of skuToTagIds) {
    const product = await fetchProductBySku(sku);
    if (!product) {
      console.log(`  ! SKU not found: ${sku}`);
      continue;
    }

    const existingTagIds = (product.tags ?? []).map((t) => t.id);
    const merged = [...new Set([...existingTagIds, ...tagIds])];
    if (merged.length === existingTagIds.length) {
      continue;
    }

    await wcFetch(`/products/${product.id}`, {
      method: 'PUT',
      body: { tags: merged.map((id) => ({ id })) },
    });
    updated++;
    console.log(`  = ${sku}: tagged`);
  }

  console.log(`\n=== Done: ${PROFESSION_TAGS.length} profession tags, ${updated} products updated ===`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
