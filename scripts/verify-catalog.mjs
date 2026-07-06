/**
 * Verify catalog expansion via WooCommerce REST API.
 * Usage: node scripts/verify-catalog.mjs
 */
import fs from 'node:fs/promises';
import { wcFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

const seed = JSON.parse(await fs.readFile('prompts/product-seed.json', 'utf8'));

const SUB_SLUGS = seed.categories.filter((c) => c.parent).map((c) => c.slug);
const PROFESSION_SLUGS = [
  'chef', 'doctor', 'nurse', 'front-office', 'security-guard', 'therapist',
  'factory-worker', 'teacher-student', 'office-staff', 'waiter', 'housekeeping',
  'restaurant-cafe', 'bartender', 'receptionist', 'caregiver', 'salon-stylist',
  'beauty-advisor', 'construction-worker', 'warehouse-staff', 'mechanic',
  'electrician', 'engineer-technician', 'driver', 'air-hostess', 'event-crew',
];

const SPOT_CHECK = ['UNLK-CRP-004', 'UNLK-HTL-006', 'UNLK-IND-003'];

async function fetchAll(path, query = {}) {
  const all = [];
  let page = 1;
  while (true) {
    const { data, headers } = await wcFetch(path, { query: { ...query, per_page: 100, page } });
    if (!Array.isArray(data) || !data.length) break;
    all.push(...data);
    const total = Number(headers.get('x-wp-total') || 0);
    if (all.length >= total || data.length < 100) break;
    page++;
  }
  return all;
}

console.log('=== Catalog Verification ===\n');

// 1. Product count
const products = await fetchAll('/products', { status: 'publish' });
console.log(`Total published products: ${products.length} (expected 46)`);
const countOk = products.length === 46;

// 2. Subcategory coverage
const categories = await fetchAll('/products/categories', { per_page: 100 });
const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
const subCats = categories.filter((c) => SUB_SLUGS.includes(c.slug));
const emptySubs = [];
for (const sub of subCats) {
  const { headers } = await wcFetch('/products', { query: { category: sub.id, per_page: 1 } });
  const count = Number(headers.get('x-wp-total') || 0);
  if (count < 1) emptySubs.push(sub.slug);
}
console.log(`Subcategories with products: ${subCats.length - emptySubs.length}/${subCats.length}`);
if (emptySubs.length) console.log(`  EMPTY: ${emptySubs.join(', ')}`);
const subsOk = emptySubs.length === 0;

// 3. Profession tags
const tags = await fetchAll('/products/tags');
const tagBySlug = Object.fromEntries(tags.map((t) => [t.slug, t]));
const missingTags = PROFESSION_SLUGS.filter((s) => !tagBySlug[s]);
const emptyTags = [];
for (const slug of PROFESSION_SLUGS) {
  const tag = tagBySlug[slug];
  if (!tag) continue;
  const { headers } = await wcFetch('/products', { query: { tag: tag.id, per_page: 1 } });
  const count = Number(headers.get('x-wp-total') || 0);
  if (count < 1) emptyTags.push(slug);
}
console.log(`Profession tags: ${PROFESSION_SLUGS.length - missingTags.length}/${PROFESSION_SLUGS.length} exist`);
if (missingTags.length) console.log(`  MISSING: ${missingTags.join(', ')}`);
console.log(`Profession tags with products: ${PROFESSION_SLUGS.length - missingTags.length - emptyTags.length}/${PROFESSION_SLUGS.length}`);
if (emptyTags.length) console.log(`  EMPTY: ${emptyTags.join(', ')}`);
const tagsOk = missingTags.length === 0 && emptyTags.length === 0;

// 4. Spot-check variations
console.log('\nSpot-check (3 new variable products):');
const spotOk = [];
for (const sku of SPOT_CHECK) {
  const { data: found } = await wcFetch('/products', { query: { sku, per_page: 1 } });
  const p = found[0];
  if (!p) { console.log(`  ! ${sku}: NOT FOUND`); spotOk.push(false); continue; }

  const seedProd = seed.products.find((x) => x.sku === sku);
  const expectedVars = seedProd.sizes.length * seedProd.colors.length;
  const { headers } = await wcFetch(`/products/${p.id}/variations`, { query: { per_page: 1 } });
  const varCount = Number(headers.get('x-wp-total') || 0);
  const typeOk = p.type === 'variable';
  const varOk = varCount === expectedVars;
  let priceOk;
  if (p.type === 'variable') {
    const { data: vars } = await wcFetch(`/products/${p.id}/variations`, { query: { per_page: 1 } });
    priceOk = vars[0]?.regular_price === seedProd.regular_price;
  } else {
    priceOk = p.regular_price === seedProd.regular_price;
  }

  console.log(`  ${sku} ${p.name}:`);
  console.log(`    type=${p.type} (variable=${typeOk}), variations=${varCount}/${expectedVars}, price=Rs ${p.type === 'variable' ? '(on variations) ' + seedProd.regular_price : p.regular_price}`);
  if (p.sale_price) console.log(`    sale=Rs ${p.sale_price}`);
  spotOk.push(typeOk && varOk && priceOk);
}

// Summary
console.log('\n=== Verification Summary ===');
console.log(`Product count (46):        ${countOk ? 'PASS' : 'FAIL'}`);
console.log(`Subcategory coverage:      ${subsOk ? 'PASS' : 'FAIL'}`);
console.log(`Profession tags (25):      ${tagsOk ? 'PASS' : 'FAIL'}`);
console.log(`Spot-check variations:     ${spotOk.every(Boolean) ? 'PASS' : 'FAIL'}`);
const allOk = countOk && subsOk && tagsOk && spotOk.every(Boolean);
console.log(`\nOverall: ${allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED'}`);
process.exit(allOk ? 0 : 1);
