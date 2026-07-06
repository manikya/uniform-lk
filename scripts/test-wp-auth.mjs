/**
 * Tests WordPress REST auth via /wp/v2/users/me using the Application Password.
 * Usage: npm run test:wp
 */
import { wpFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

try {
  const me = await wpFetch('/wp/v2/users/me?context=edit');
  console.log('WordPress auth OK');
  console.log(`  User: ${me.name} (id ${me.id})`);
  console.log(`  Roles: ${(me.roles || []).join(', ') || 'n/a'}`);
} catch (err) {
  console.error('WordPress auth FAILED');
  console.error(`  ${err.message}`);
  process.exit(1);
}
