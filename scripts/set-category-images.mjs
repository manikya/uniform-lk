/**
 * Uploads category hero images and assigns them to WooCommerce product categories.
 *
 * Usage: node scripts/set-category-images.mjs
 */
import path from 'node:path';
import { wcFetch, requireEnv } from './lib.mjs';
import { uploadMedia } from './upload-media.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET', 'WP_USERNAME', 'WP_APP_PASSWORD');

const IMAGES_DIR = path.resolve('wp-content/themes/uniform-lk/assets/generated/images');

const CATEGORY_IMAGES = [
  { slug: 'corporate-uniforms', file: 'category-corporate.webp', title: 'Corporate Uniforms' },
  { slug: 'hotel-hospitality-uniforms', file: 'category-hotel.webp', title: 'Hotel & Hospitality Uniforms' },
  { slug: 'healthcare-uniforms', file: 'category-healthcare.webp', title: 'Healthcare Uniforms' },
  { slug: 'spa-salon-uniforms', file: 'category-spa.webp', title: 'Spa & Salon Uniforms' },
  { slug: 'industrial-workwear', file: 'category-industrial.webp', title: 'Industrial & Workwear' },
  { slug: 'security-uniforms', file: 'category-security.webp', title: 'Security Uniforms' },
  { slug: 'school-uniforms', file: 'category-school.webp', title: 'School Uniforms' },
  { slug: 't-shirts-polos', file: 'category-tshirts.webp', title: 'T-Shirts & Polos' },
];

async function main() {
  const { data: categories } = await wcFetch('/products/categories', { query: { per_page: 100 } });
  const bySlug = new Map(categories.map((c) => [c.slug, c]));

  const results = { updated: [], failed: [] };

  for (const entry of CATEGORY_IMAGES) {
    try {
      const category = bySlug.get(entry.slug);
      if (!category) throw new Error(`Category slug "${entry.slug}" not found`);

      const filePath = path.join(IMAGES_DIR, entry.file);
      console.log(`Uploading ${entry.file} for "${category.name}" (id ${category.id})...`);
      const media = await uploadMedia({
        file: filePath,
        title: entry.title,
        alt: `${entry.title} — Uniform.lk, Sri Lanka`,
      });

      await wcFetch(`/products/categories/${category.id}`, {
        method: 'PUT',
        body: { image: { id: media.id } },
      });

      results.updated.push(`${entry.slug} → media ${media.id}`);
      console.log(`  ✓ Assigned image id ${media.id}`);
    } catch (err) {
      results.failed.push(`${entry.slug}: ${err.message}`);
      console.error(`  ✗ ${entry.slug}: ${err.message}`);
    }
  }

  console.log('\n=== Category images ===');
  console.log(`Updated: ${results.updated.length}`);
  for (const line of results.updated) console.log(`  + ${line}`);
  if (results.failed.length) {
    console.log(`Failed: ${results.failed.length}`);
    for (const line of results.failed) console.log(`  ! ${line}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
