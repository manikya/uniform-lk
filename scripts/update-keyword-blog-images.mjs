/**
 * Upload matching featured images for keyword blog posts and update posts.
 *
 * Usage: node scripts/update-keyword-blog-images.mjs
 */
import { wpFetch, requireEnv } from './lib.mjs';
import { uploadMedia } from './upload-media.mjs';
import { imagePaths } from './image-paths.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

const UPDATES = [
  {
    slug: 'best-fabric-staff-uniforms-sri-lanka-climate',
    image: 'blog-fabric-tropical-climate',
    imageAlt: 'Breathable poly-cotton uniform fabric samples for Sri Lanka’s tropical climate',
  },
  {
    slug: 'custom-uniform-cost-guide-sri-lanka',
    image: 'blog-custom-uniform-cost',
    imageAlt: 'Custom staff shirts with embroidery setup for bulk uniform costing in Sri Lanka',
  },
  {
    slug: 'hotel-uniforms-by-role-sri-lanka',
    image: 'blog-hotel-uniforms-by-role',
    imageAlt: 'Hotel front desk, housekeeping and chef uniforms by role in Sri Lanka',
  },
  {
    slug: 'nurse-scrub-lab-coat-buying-guide-sri-lanka',
    image: 'blog-nurse-scrubs-lab-coats',
    imageAlt: 'Nurse in scrubs and clinician in a lab coat in a Sri Lankan hospital corridor',
  },
  {
    slug: 'school-uniform-sri-lanka-price-ordering-guide',
    image: 'blog-school-uniform-ordering',
    imageAlt: 'Folded white school shirts and navy trousers ready for ordering in Sri Lanka',
  },
  {
    slug: 'el-nino-heat-staff-uniforms-fabric-sri-lanka',
    image: 'blog-el-nino-heat-uniforms',
    imageAlt: 'Outdoor staff in light breathable uniforms during hot El Niño weather in Sri Lanka',
  },
];

async function main() {
  for (const item of UPDATES) {
    const posts = await wpFetch(`/wp/v2/posts?slug=${encodeURIComponent(item.slug)}&status=any`);
    const post = posts[0];
    if (!post) {
      console.log(`! missing post ${item.slug}`);
      continue;
    }

    const file = imagePaths(item.image).webp;
    console.log(`Uploading ${item.image} for ${item.slug}...`);
    const media = await uploadMedia({
      file,
      title: post.title?.rendered || item.image,
      alt: item.imageAlt,
    });

    await wpFetch(`/wp/v2/posts/${post.id}`, {
      method: 'POST',
      body: { featured_media: media.id },
    });

    console.log(`+ post ${post.id} → media ${media.id} (${media.source_url})`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
