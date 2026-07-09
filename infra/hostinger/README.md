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
| `UNIFORM_LK_GA4_ID` | Optional GA4 measurement ID (e.g. `G-XXXXXXXX`) |
| `UNIFORM_LK_GOOGLE_SITE_VERIFICATION` | Optional Search Console HTML verification token |

## What gets synced

- `wp-content/themes/uniform-lk/` (custom theme)
- `wp-content/plugins/woocommerce/`
- `wp-content/uploads/` (media)

Remote `wp-cli` activates WooCommerce, activates the theme, and flushes caches.

## Marketing & analytics plugins

Installed automatically on deploy:

| Plugin | Purpose | WP Admin setup |
|--------|---------|----------------|
| **Microsoft Clarity** | Heatmaps, session recordings | **Settings → Clarity** — paste project ID from [clarity.microsoft.com](https://clarity.microsoft.com) |
| **Meta for WooCommerce** | Facebook/Instagram Pixel, catalog sync, ads | **Marketing → Facebook** — connect Meta Business account + Pixel |
| **Google for WooCommerce** | Merchant Center product feed, free listings, Google Ads | **Marketing → Google** — connect Google account + Merchant Center |

### One-time setup checklist

1. **Microsoft Clarity** — create project for `uniform.lk`, copy ID into plugin settings.
2. **Meta** — create/use [Meta Business Suite](https://business.facebook.com), add Pixel, connect catalog (WooCommerce syncs products automatically).
3. **Google Merchant** — create [Merchant Center](https://merchants.google.com) account, verify domain, link in **Marketing → Google**. Ensure product titles, prices, GTIN/SKU, and images are complete.
4. **Google Analytics 4** — optional but recommended; connect via Google for WooCommerce or [Site Kit](https://wordpress.org/plugins/google-site-kit/).
5. **Cookie consent** — add a banner before tracking fires (e.g. Complianz or CookieYes) if you run EU/UK traffic or want best practice.
6. **Zoho SMTP** — finish email: `ZOHO_SMTP_APP_PASSWORD=... bash scripts/setup-zoho-smtp.sh`

## Other plugins worth adding (not auto-installed)

| Area | Suggested plugin | Why |
|------|------------------|-----|
| SEO | Rank Math or keep theme SEO | Sitemaps, schema, Search Console |
| Security | Wordfence or Cloudflare WAF | Brute-force / bot protection |
| Backups | UpdraftPlus | Off-site backups beyond Hostinger |
| Reviews | Judge.me or WooCommerce reviews | Social proof on product pages |
| Cart recovery | Klaviyo or WooCommerce abandoned cart | Recover lost checkouts |
| Payments | PayHere / WebXPay | Card payments in Sri Lanka (currently BACS only) |
| CAPTCHA | reCAPTCHA on checkout | Reduce fake orders |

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

## Production deploy

**Live site:** https://uniform.lk — Hostinger only.

```bash
npm run deploy:hostinger
```

See [infra/hostinger/README.md](infra/hostinger/README.md).

Local Docker (`npm run docker:up`) is for development on `localhost:8091` only. The former VPS staging site (`uniformlk.capricon.lk`) was removed; see [infra/vps/README.md](infra/vps/README.md).

## VPS vs Hostinger

| | VPS staging (removed) | Hostinger (`npm run deploy:hostinger`) |
|--|------------------------|----------------------------------------|
| Status | Decommissioned 2026-07-08 | **Production** |
| Stack | Was Docker + MariaDB | Managed WordPress + LiteSpeed |
| Path | Was `/opt/uniformlk` | `~/domains/uniform.lk/public_html` |
| SSH port | 22 | 65002 |
