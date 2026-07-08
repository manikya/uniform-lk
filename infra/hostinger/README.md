# Uniform.lk — Hostinger WordPress hosting

**SSH:** `ssh -p 65002 u181949510@5.183.10.208`  
**WordPress path:** `~/domains/uniform.lk/public_html`  
**Domain:** https://uniform.lk

## DNS (required before https://uniform.lk serves WordPress)

`uniform.lk` must point to Hostinger, not another host (e.g. Shopify).

In your DNS panel, set:

| Type | Name | Value |
|------|------|-------|
| A | `@` | `5.183.10.208` |
| A | `www` | `5.183.10.208` |

Until DNS propagates, WordPress is reachable on the server at `http://5.183.10.208` with `Host: uniform.lk`. Deploy scripts use that automatically for REST seeding.

After DNS propagates, enable HTTPS in Hostinger hPanel, then:

```bash
ssh -p 65002 u181949510@5.183.10.208 \
  "wp --path=domains/uniform.lk/public_html option update home 'https://uniform.lk' && \
   wp --path=domains/uniform.lk/public_html option update siteurl 'https://uniform.lk'"
```

## Deploy

```bash
npm run deploy:hostinger
```

Environment overrides (optional):

| Variable | Default |
|----------|---------|
| `HOSTINGER_USER` | `u181949510` |
| `HOSTINGER_HOST` | `5.183.10.208` |
| `HOSTINGER_PORT` | `65002` |
| `HOSTINGER_WP_DIR` | `domains/uniform.lk/public_html` |
| `HOSTINGER_DOMAIN` | `https://uniform.lk` |
| `HOSTINGER_WP_USER` | `uniformlk2@gmail.com` |
| `HOSTINGER_SEED` | `1` (run page seed via REST API) |
| `HOSTINGER_SSH_KEY` | `~/.ssh/id_ed25519` |

## What gets synced

- `wp-content/themes/uniform-lk/` (custom theme)
- `wp-content/plugins/woocommerce/`
- `wp-content/uploads/` (media)

Remote `wp-cli` activates WooCommerce, activates the theme, and flushes caches.

## After first deploy

1. Log in to https://uniform.lk/wp-admin
2. **WooCommerce → Settings → Advanced → REST API** — create a key with Read/Write
3. Seed products and shipping:

```bash
WP_URL=https://uniform.lk \
WC_CONSUMER_KEY=ck_... \
WC_CONSUMER_SECRET=cs_... \
WP_USERNAME=uniformlk2@gmail.com \
WP_APP_PASSWORD=xxxx \
node scripts/setup-woocommerce.mjs

WP_URL=https://uniform.lk WC_CONSUMER_KEY=... WC_CONSUMER_SECRET=... node scripts/create-products.mjs
```

## VPS vs Hostinger

| | VPS (`npm run deploy`) | Hostinger (`npm run deploy:hostinger`) |
|--|------------------------|----------------------------------------|
| Stack | Docker + MariaDB | Managed WordPress + LiteSpeed |
| Path | `/opt/uniformlk` | `~/domains/uniform.lk/public_html` |
| SSH port | 22 | 65002 |
