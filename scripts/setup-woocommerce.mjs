/**
 * Configures WooCommerce shipping zones and payment gateways for Sri Lanka.
 *
 * Usage: node scripts/setup-woocommerce.mjs
 */
import { wcFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');

async function findZoneByName(name) {
  const { data: zones } = await wcFetch('/shipping/zones');
  for (const zone of zones) {
    if (zone.name === name) return zone;
  }
  return null;
}

async function ensureSriLankaZone() {
  let zone = await findZoneByName('Sri Lanka');
  if (!zone) {
    const { data } = await wcFetch('/shipping/zones', {
      method: 'POST',
      body: { name: 'Sri Lanka' },
    });
    zone = data;
    console.log(`  + Created shipping zone "Sri Lanka" (id ${zone.id})`);
  } else {
    console.log(`  = Shipping zone "Sri Lanka" already exists (id ${zone.id})`);
  }

  // Add LK location
  const { data: locations } = await wcFetch(`/shipping/zones/${zone.id}/locations`);
  const hasLK = locations.some((l) => l.code === 'LK' && l.type === 'country');
  if (!hasLK) {
    await wcFetch(`/shipping/zones/${zone.id}/locations`, {
      method: 'POST',
      body: [{ code: 'LK', type: 'country' }],
    });
    console.log('  + Added location LK');
  } else {
    console.log('  = Location LK already set');
  }

  // Get existing methods
  const { data: methods } = await wcFetch(`/shipping/zones/${zone.id}/methods`);
  const byId = new Map(methods.map((m) => [m.id, m]));

  let hasFlatRate = false;

  for (const method of methods) {
    if (method.method_id === 'flat_rate') {
      hasFlatRate = true;
      await wcFetch(`/shipping/zones/${zone.id}/methods/${method.instance_id}`, {
        method: 'PUT',
        body: {
          enabled: true,
          settings: {
            title: { value: 'Free Islandwide Delivery' },
            cost: { value: '0' },
          },
        },
      });
      console.log(`  = Updated flat_rate (instance ${method.instance_id})`);
    }
    if (method.method_id === 'free_shipping') {
      await wcFetch(`/shipping/zones/${zone.id}/methods/${method.instance_id}`, {
        method: 'PUT',
        body: { enabled: false },
      });
      console.log(`  = Disabled free_shipping (instance ${method.instance_id})`);
    }
  }

  if (!hasFlatRate) {
    const { data } = await wcFetch(`/shipping/zones/${zone.id}/methods`, {
      method: 'POST',
      body: { method_id: 'flat_rate' },
    });
    await wcFetch(`/shipping/zones/${zone.id}/methods/${data.instance_id}`, {
      method: 'PUT',
      body: {
        enabled: true,
        settings: {
          title: { value: 'Free Islandwide Delivery' },
          cost: { value: '0' },
        },
      },
    });
    console.log(`  + Added flat_rate (instance ${data.instance_id})`);
  }

  return zone.id;
}

async function ensurePaymentGateways() {
  const { data: gateways } = await wcFetch('/payment_gateways');

  for (const gw of gateways) {
    if (gw.id === 'cod') {
      await wcFetch('/payment_gateways/cod', {
        method: 'PUT',
        body: { enabled: false, title: 'Cash on Delivery' },
      });
      console.log('  = Disabled COD (Cash on Delivery)');
    }
    if (gw.id === 'bacs') {
      await wcFetch('/payment_gateways/bacs', {
        method: 'PUT',
        body: { enabled: false, title: 'Direct Bank Transfer' },
      });
      console.log('  = Disabled BACS (Direct Bank Transfer)');
    }
  }
}

async function ensureCheckoutSettings() {
  console.log('\nSetting checkout country and field rules...');
  await wcFetch('/settings/general/woocommerce_default_country', {
    method: 'PUT',
    body: { value: 'LK' },
  });
  await wcFetch('/settings/general/woocommerce_allowed_countries', {
    method: 'PUT',
    body: { value: 'specific' },
  });
  await wcFetch('/settings/general/woocommerce_specific_allowed_countries', {
    method: 'PUT',
    body: { value: ['LK'] },
  });
  await wcFetch('/settings/general/woocommerce_ship_to_countries', {
    method: 'PUT',
    body: { value: 'specific' },
  });
  await wcFetch('/settings/general/woocommerce_specific_ship_to_countries', {
    method: 'PUT',
    body: { value: ['LK'] },
  });
  console.log('  = Selling and shipping: Sri Lanka only');
  console.log('  = Default country: LK');
}

async function main() {
  console.log('Setting up shipping zone...');
  const zoneId = await ensureSriLankaZone();

  console.log('\nSetting up payment gateways...');
  await ensurePaymentGateways();

  await ensureCheckoutSettings();

  console.log('\n=== WooCommerce setup complete ===');
  console.log(`  Shipping zone: Sri Lanka (id ${zoneId})`);
  console.log('  Methods: Free Islandwide Delivery');
  console.log('  Payments: OnePay / card gateways (BACS and COD disabled)');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
