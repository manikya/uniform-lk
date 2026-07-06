/**
 * Upgrade Uniform.lk simple products to variable products with Size/Color
 * attributes, variations, and profession tags.
 *
 * Idempotent: skips products already type=variable; reuses existing attributes/terms.
 *
 * Usage: node scripts/upgrade-to-variable.mjs
 */
import { wcFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];

const SIZE_RANGES = {
  'XS-4XL': ALL_SIZES,
  'XS-2XL': ['XS', 'S', 'M', 'L', 'XL', '2XL'],
  'S-4XL': ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
  'M-4XL': ['M', 'L', 'XL', '2XL', '3XL', '4XL'],
  'SML': ['S', 'M', 'L'],
};

const SIZE_TERMS = ALL_SIZES;
const COLOR_TERMS = [
  'White', 'Sky Blue', 'Navy', 'Charcoal', 'Black', 'Teal', 'Sage Green',
  'Burgundy', 'Ceil Blue', 'Maroon', 'Red', 'Royal Blue', 'Fluorescent Yellow',
  'Espresso Brown', 'Stone',
  'Black Check', 'Lilac', 'Sand', 'Surgical Green', 'Mint Green',
  'Blush Pink', 'Hi-Vis Orange', 'Khaki', 'Silver Gray',
];

/** Per-SKU catalog config: sizes key, colors list. */
const PRODUCT_CONFIG = {
  'UNLK-CRP-001': { sizes: 'XS-4XL', colors: ['Sky Blue', 'White', 'Navy'] },
  'UNLK-CRP-002': { sizes: 'XS-4XL', colors: ['Navy', 'White', 'Black'] },
  'UNLK-CRP-003': { sizes: 'XS-4XL', colors: ['Charcoal', 'Navy', 'Black'] },
  'UNLK-CRP-004': { sizes: 'XS-4XL', colors: ['Navy', 'Charcoal', 'Black'] },
  'UNLK-CRP-005': { sizes: 'XS-2XL', colors: ['Navy', 'Black', 'Burgundy'] },
  'UNLK-CRP-006': { sizes: 'XS-2XL', colors: ['Sky Blue', 'White', 'Lilac'] },
  'UNLK-CRP-007': { sizes: 'XS-4XL', colors: ['Charcoal', 'Navy', 'Black'] },
  'UNLK-HTL-001': { sizes: 'XS-4XL', colors: ['White', 'Black'] },
  'UNLK-HTL-002': { sizes: 'XS-4XL', colors: ['Teal', 'Navy', 'Burgundy'] },
  'UNLK-HTL-003': { sizes: 'SML', colors: ['Espresso Brown', 'Black', 'Charcoal'] },
  'UNLK-HTL-004': { sizes: 'XS-4XL', colors: ['Black', 'Black Check', 'Charcoal'] },
  'UNLK-HTL-005': { sizes: 'SML', colors: ['White', 'Black', 'Red'] },
  'UNLK-HTL-006': { sizes: 'XS-4XL', colors: ['White', 'Sky Blue', 'Burgundy'] },
  'UNLK-HTL-007': { sizes: 'XS-4XL', colors: ['Black', 'Charcoal', 'Navy'] },
  'UNLK-HTL-008': { sizes: 'XS-2XL', colors: ['Teal', 'White', 'Sand'] },
  'UNLK-MED-001': { sizes: 'XS-4XL', colors: ['Teal', 'Navy', 'Burgundy', 'Ceil Blue'] },
  'UNLK-MED-002': { sizes: 'XS-4XL', colors: ['White'] },
  'UNLK-MED-003': { sizes: 'XS-4XL', colors: ['White', 'Ceil Blue', 'Teal'] },
  'UNLK-MED-004': { sizes: 'XS-4XL', colors: ['White', 'Navy', 'Ceil Blue'] },
  'UNLK-MED-005': { sizes: 'S-4XL', colors: ['Surgical Green', 'Ceil Blue'] },
  'UNLK-MED-006': { sizes: 'S-4XL', colors: ['Sky Blue', 'Mint Green'] },
  'UNLK-SPA-001': { sizes: 'XS-4XL', colors: ['Sage Green', 'White', 'Stone'] },
  'UNLK-SPA-002': { sizes: 'XS-2XL', colors: ['Black', 'Charcoal'] },
  'UNLK-SPA-003': { sizes: 'SML', colors: ['Black', 'Blush Pink', 'Charcoal'] },
  'UNLK-SPA-004': { sizes: 'XS-4XL', colors: ['White', 'Sage Green', 'Stone'] },
  'UNLK-SPA-005': { sizes: 'XS-4XL', colors: ['White', 'Stone', 'Black'] },
  'UNLK-SPA-006': { sizes: 'SML', colors: ['White', 'Sand'] },
  'UNLK-SPA-008': { sizes: 'XS-2XL', colors: ['White', 'Sand', 'Sage Green'] },
  'UNLK-IND-001': { sizes: 'S-4XL', colors: ['Royal Blue', 'Navy', 'Charcoal'] },
  'UNLK-IND-002': { sizes: 'M-4XL', colors: ['Fluorescent Yellow'] },
  'UNLK-IND-003': { sizes: 'M-4XL', colors: ['Fluorescent Yellow', 'Hi-Vis Orange'] },
  'UNLK-IND-004': { sizes: 'S-4XL', colors: ['Khaki', 'Royal Blue', 'Charcoal'] },
  'UNLK-IND-005': { sizes: 'S-4XL', colors: ['Khaki', 'Charcoal', 'Navy'] },
  'UNLK-IND-006': { sizes: 'S-4XL', colors: ['Navy', 'Charcoal', 'Hi-Vis Orange'] },
  'UNLK-SEC-001': { sizes: 'S-4XL', colors: ['Navy', 'Black'] },
  'UNLK-SEC-002': { sizes: 'S-4XL', colors: ['Navy', 'Black'] },
  'UNLK-SEC-003': { sizes: 'S-4XL', colors: ['Navy', 'Black'] },
  'UNLK-SCH-001': { sizes: 'XS-2XL', colors: ['White'] },
  'UNLK-SCH-002': { sizes: 'XS-2XL', colors: ['Navy', 'White', 'Black'] },
  'UNLK-TSH-001': { sizes: 'XS-4XL', colors: ['Maroon', 'Navy', 'White', 'Red', 'Black'] },
  'UNLK-TSH-002': { sizes: 'XS-4XL', colors: ['Red', 'White', 'Navy', 'Black', 'Maroon'] },
  'UNLK-TSH-003': { sizes: 'XS-4XL', colors: ['White', 'Navy', 'Black', 'Maroon'] },
};

const PROFESSION_TAGS = [
  { slug: 'chef', name: 'Chef', skus: ['UNLK-HTL-001', 'UNLK-HTL-003', 'UNLK-HTL-004', 'UNLK-HTL-005'] },
  { slug: 'doctor', name: 'Doctor', skus: ['UNLK-MED-002', 'UNLK-MED-005'] },
  { slug: 'nurse', name: 'Nurse', skus: ['UNLK-MED-001', 'UNLK-MED-003', 'UNLK-MED-004', 'UNLK-MED-005'] },
  { slug: 'front-office', name: 'Front Office', skus: ['UNLK-HTL-002', 'UNLK-CRP-001', 'UNLK-CRP-002', 'UNLK-CRP-004', 'UNLK-CRP-005', 'UNLK-CRP-006', 'UNLK-HTL-008', 'UNLK-HTL-010'] },
  { slug: 'security-guard', name: 'Security Guard', skus: ['UNLK-SEC-001', 'UNLK-SEC-002', 'UNLK-SEC-003'] },
  { slug: 'therapist', name: 'Therapist', skus: ['UNLK-SPA-001', 'UNLK-SPA-002', 'UNLK-SPA-004', 'UNLK-SPA-005', 'UNLK-SPA-006', 'UNLK-SPA-008', 'UNLK-SPA-009'] },
  { slug: 'factory-worker', name: 'Factory Worker', skus: ['UNLK-IND-001', 'UNLK-IND-002', 'UNLK-IND-003', 'UNLK-IND-004', 'UNLK-IND-005'] },
  { slug: 'teacher-student', name: 'Teacher & Student', skus: ['UNLK-SCH-001', 'UNLK-SCH-002'] },
  { slug: 'office-staff', name: 'Office Staff', skus: ['UNLK-CRP-001', 'UNLK-CRP-002', 'UNLK-CRP-003', 'UNLK-TSH-001', 'UNLK-CRP-004', 'UNLK-CRP-005', 'UNLK-CRP-006', 'UNLK-CRP-007', 'UNLK-TSH-003'] },
  { slug: 'waiter', name: 'Waiter', skus: ['UNLK-HTL-006', 'UNLK-HTL-007', 'UNLK-CRP-007', 'UNLK-HTL-010'] },
  { slug: 'housekeeping', name: 'Housekeeping', skus: ['UNLK-HTL-006', 'UNLK-HTL-007', 'UNLK-HTL-008', 'UNLK-HTL-009'] },
  { slug: 'restaurant-cafe', name: 'Restaurant & Cafe', skus: ['UNLK-HTL-006', 'UNLK-HTL-007'] },
  { slug: 'bartender', name: 'Bartender', skus: ['UNLK-CRP-007'] },
  { slug: 'receptionist', name: 'Receptionist', skus: ['UNLK-CRP-004', 'UNLK-HTL-008', 'UNLK-HTL-010'] },
  { slug: 'caregiver', name: 'Caregiver', skus: ['UNLK-MED-003', 'UNLK-MED-004', 'UNLK-MED-006'] },
  { slug: 'salon-stylist', name: 'Salon Stylist', skus: ['UNLK-SPA-003', 'UNLK-SPA-007'] },
  { slug: 'beauty-advisor', name: 'Beauty Advisor', skus: ['UNLK-SPA-003'] },
  { slug: 'construction-worker', name: 'Construction Worker', skus: ['UNLK-IND-003', 'UNLK-IND-005', 'UNLK-IND-006'] },
  { slug: 'warehouse-staff', name: 'Warehouse Staff', skus: ['UNLK-IND-003'] },
  { slug: 'mechanic', name: 'Mechanic', skus: ['UNLK-IND-004', 'UNLK-IND-005'] },
  { slug: 'electrician', name: 'Electrician', skus: ['UNLK-IND-004'] },
  { slug: 'engineer-technician', name: 'Engineer & Technician', skus: ['UNLK-IND-006'] },
  { slug: 'driver', name: 'Driver', skus: ['UNLK-SEC-003'] },
  { slug: 'air-hostess', name: 'Air Hostess', skus: ['UNLK-CRP-005'] },
  { slug: 'event-crew', name: 'Event Crew', skus: ['UNLK-TSH-003'] },
];

const CHUNK_SIZE = 50;

function resolveSizes(key) {
  return SIZE_RANGES[key] ?? ALL_SIZES;
}

function distributeStock(totalStock, variationCount, minimum = 5) {
  const per = Math.max(minimum, Math.floor(Number(totalStock) / variationCount) || minimum);
  return per;
}

async function ensureAttribute(name, slug) {
  const { data: existing } = await wcFetch('/products/attributes');
  const found = existing.find((a) => a.slug === slug || a.slug === slug.replace(/^pa_/, ''));
  if (found) {
    console.log(`  = Attribute "${name}" already exists (id ${found.id}, slug ${found.slug})`);
    return found;
  }
  const { data } = await wcFetch('/products/attributes', {
    method: 'POST',
    body: { name, slug, type: 'select', order_by: 'menu_order', has_archives: true },
  });
  console.log(`  + Created attribute "${name}" (id ${data.id}, slug ${data.slug})`);
  return data;
}

async function ensureAttributeTerms(attrId, terms) {
  const { data: existing } = await wcFetch(`/products/attributes/${attrId}/terms`, {
    query: { per_page: 100 },
  });
  const byName = new Map(existing.map((t) => [t.name.toLowerCase(), t]));
  for (let i = 0; i < terms.length; i++) {
    const name = terms[i];
    if (byName.has(name.toLowerCase())) continue;
    await wcFetch(`/products/attributes/${attrId}/terms`, {
      method: 'POST',
      body: { name, menu_order: i },
    });
    console.log(`    + Term "${name}" (menu_order ${i})`);
  }
}

async function setupGlobalAttributes() {
  console.log('\n=== Task 1: Global attributes ===');
  const sizeAttr = await ensureAttribute('Size', 'pa_size');
  const colorAttr = await ensureAttribute('Color', 'pa_color');

  console.log('  Size terms:');
  await ensureAttributeTerms(sizeAttr.id, SIZE_TERMS);
  console.log('  Color terms:');
  await ensureAttributeTerms(colorAttr.id, COLOR_TERMS);

  return { sizeAttr, colorAttr };
}

async function fetchProductBySku(sku) {
  const { data } = await wcFetch('/products', { query: { sku, per_page: 1 } });
  return data[0] ?? null;
}

async function getVariationCount(productId) {
  const { headers } = await wcFetch(`/products/${productId}/variations`, {
    query: { per_page: 1 },
  });
  return Number(headers.get('x-wp-total') || 0);
}

function buildVariationPayloads(product, config, sizeAttr, colorAttr) {
  const sizes = resolveSizes(config.sizes);
  const colors = config.colors;
  const combos = [];
  for (const size of sizes) {
    for (const color of colors) {
      combos.push({ size, color });
    }
  }
  const stockEach = distributeStock(product.stock_quantity ?? 0, combos.length);

  return combos.map(({ size, color }) => {
    const payload = {
      regular_price: product.regular_price,
      manage_stock: true,
      stock_quantity: stockEach,
      attributes: [
        { id: sizeAttr.id, name: 'Size', option: size },
        { id: colorAttr.id, name: 'Color', option: color },
      ],
    };
    if (product.sale_price) payload.sale_price = product.sale_price;
    return payload;
  });
}

async function convertProduct(product, config, sizeAttr, colorAttr) {
  const sizes = resolveSizes(config.sizes);
  const colors = config.colors;
  const expectedVariations = sizes.length * colors.length;

  if (product.type === 'variable') {
    const existing = await getVariationCount(product.id);
    console.log(`  = ${product.sku} already variable (id ${product.id}, ${existing} variations)`);
    return { sku: product.sku, id: product.id, variations: existing, skipped: true };
  }

  console.log(`  → ${product.sku} ${product.name} (id ${product.id})`);
  console.log(`    ${sizes.length} sizes × ${colors.length} colors = ${expectedVariations} variations`);

  await wcFetch(`/products/${product.id}`, {
    method: 'PUT',
    body: {
      type: 'variable',
      attributes: [
        {
          id: sizeAttr.id,
          name: 'Size',
          position: 0,
          visible: true,
          variation: true,
          options: sizes,
        },
        {
          id: colorAttr.id,
          name: 'Color',
          position: 1,
          visible: true,
          variation: true,
          options: colors,
        },
      ],
      default_attributes: [],
    },
  });

  const payloads = buildVariationPayloads(product, config, sizeAttr, colorAttr);
  let created = 0;

  for (let i = 0; i < payloads.length; i += CHUNK_SIZE) {
    const chunk = payloads.slice(i, i + CHUNK_SIZE);
    const batchNum = Math.floor(i / CHUNK_SIZE) + 1;
    const totalBatches = Math.ceil(payloads.length / CHUNK_SIZE);
    console.log(`    Batch ${batchNum}/${totalBatches}: creating ${chunk.length} variations...`);

    const { data } = await wcFetch(`/products/${product.id}/variations/batch`, {
      method: 'POST',
      body: { create: chunk },
    });
    created += (data.create ?? []).length;
  }

  console.log(`    ✓ Created ${created} variations`);
  return { sku: product.sku, id: product.id, variations: created, skipped: false };
}

async function convertAllProducts(sizeAttr, colorAttr) {
  console.log('\n=== Task 2: Convert products to variable ===');
  const results = [];

  for (const [sku, config] of Object.entries(PRODUCT_CONFIG)) {
    const product = await fetchProductBySku(sku);
    if (!product) {
      console.warn(`  ! Product ${sku} not found — skipping`);
      continue;
    }
    const result = await convertProduct(product, config, sizeAttr, colorAttr);
    results.push(result);
  }

  return results;
}

async function ensureTag(tagDef) {
  const { data: found } = await wcFetch('/products/tags', { query: { slug: tagDef.slug, per_page: 1 } });
  if (found.length) return found[0];

  const { data } = await wcFetch('/products/tags', {
    method: 'POST',
    body: { name: tagDef.name, slug: tagDef.slug },
  });
  console.log(`  + Created tag "${tagDef.name}" (id ${data.id})`);
  return data;
}

async function assignProfessionTags() {
  console.log('\n=== Task 3: Profession tags ===');
  const tagBySlug = {};
  for (const tagDef of PROFESSION_TAGS) {
    tagBySlug[tagDef.slug] = await ensureTag(tagDef);
  }

  const skuToTagIds = new Map();
  for (const tagDef of PROFESSION_TAGS) {
    for (const sku of tagDef.skus) {
      if (!skuToTagIds.has(sku)) skuToTagIds.set(sku, []);
      skuToTagIds.get(sku).push(tagBySlug[tagDef.slug].id);
    }
  }

  const assignments = [];
  for (const [sku, tagIds] of skuToTagIds) {
    const product = await fetchProductBySku(sku);
    if (!product) continue;

    const existingTagIds = (product.tags ?? []).map((t) => t.id);
    const merged = [...new Set([...existingTagIds, ...tagIds])];

    await wcFetch(`/products/${product.id}`, {
      method: 'PUT',
      body: { tags: merged.map((id) => ({ id })) },
    });

    const tagNames = PROFESSION_TAGS
      .filter((t) => t.skus.includes(sku))
      .map((t) => t.name);
    console.log(`  = ${sku}: ${tagNames.join(', ')}`);
    assignments.push({ sku, id: product.id, tags: tagNames });
  }

  return assignments;
}

async function main() {
  const { sizeAttr, colorAttr } = await setupGlobalAttributes();
  console.log(`\nAttribute IDs: Size=${sizeAttr.id}, Color=${colorAttr.id}`);

  const conversionResults = await convertAllProducts(sizeAttr, colorAttr);
  const tagAssignments = await assignProfessionTags();

  console.log('\n=== Summary ===');
  console.log(`Size attribute id: ${sizeAttr.id}`);
  console.log(`Color attribute id: ${colorAttr.id}`);
  console.log('\nPer-product variation counts:');
  for (const r of conversionResults) {
    const expected = (() => {
      const cfg = PRODUCT_CONFIG[r.sku];
      return resolveSizes(cfg.sizes).length * cfg.colors.length;
    })();
    const status = r.skipped ? '(already variable)' : '(converted)';
    console.log(`  ${r.sku}: ${r.variations} variations ${status} [expected ${expected}]`);
  }
  console.log('\nTag assignments:');
  for (const a of tagAssignments) {
    console.log(`  ${a.sku}: ${a.tags.join(', ')}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
