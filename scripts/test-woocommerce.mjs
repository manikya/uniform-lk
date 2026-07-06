/**
 * Tests the WooCommerce REST API via /wc/v3/products.
 * Usage: npm run test:wc
 */
import { wcFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

try {
  const { status, data, headers } = await wcFetch('/products', { query: { per_page: 5 } });
  console.log('WooCommerce API OK');
  console.log(`  Status: ${status}`);
  console.log(`  Total products: ${headers.get('x-wp-total') ?? data.length}`);
  for (const p of data) {
    console.log(`  - #${p.id} ${p.name} (${p.sku || 'no sku'}) LKR ${p.regular_price || '0'}`);
  }
  if (!data.length) console.log('  (store has no products yet)');
} catch (err) {
  console.error('WooCommerce API FAILED');
  console.error(`  ${err.message}`);
  process.exit(1);
}
