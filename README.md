# Uniform.lk — Local WooCommerce Store

Sri Lanka's professional uniform manufacturer & supplier. Local WordPress +
WooCommerce development environment with a custom block theme, AI-generated
imagery, and seed tooling.

## Stack

| Service | URL | Notes |
|---|---|---|
| WordPress | http://localhost:8091 | wp-admin user `admin` (password in `.env` → `WP_ADMIN_PASSWORD`) |
| phpMyAdmin | http://localhost:8082 | root / root |
| MariaDB | internal | `wordpress` / `wordpress` |

Ports were chosen not to clash with ravestore.lk (8090/8081).

## Quick start

```bash
npm install
npm run setup:data          # create data/ dirs; migrate legacy Docker volumes once
docker compose up -d        # or: npm run docker:up
open http://localhost:8091
```

## Data persistence

Everything durable lives **on disk inside this repo**:

| Location | What |
|----------|------|
| `data/database/` | MariaDB (products, orders, pages, settings) |
| `data/wordpress-core/` | WordPress core + `wp-config.php` |
| `wp-content/themes/` | Themes (`uniform-lk` is in git) |
| `wp-content/plugins/` | WooCommerce etc. |
| `wp-content/uploads/` | Media library + customer logos |
| `prompts/` | Catalog seed + image prompts (source of truth in git) |

See `data/README.md` and `wp-content/README.md` for details.

```bash
npm run setup:data    # first-time folder setup + volume migration
npm run backup:data   # tarball of database + uploads
```

Safe restart: `docker compose restart` or `docker compose down && docker compose up -d`

**Do not delete** `data/database/` or `data/wordpress-core/`.

## Project layout

- `data/` — on-disk database and WordPress core (see `data/README.md`)
- `wp-content/` — themes, plugins, uploads (see `wp-content/README.md`)
- `wp-content/themes/uniform-lk/` — custom block theme (light, navy/red brand,
  built-in SEO: meta descriptions, Open Graph, JSON-LD Product/Organization/
  Breadcrumb/BlogPosting schema)
- `prompts/` — brand system, theme design spec, product seed data, image
  prompt library
- `scripts/` — Node tooling (WP/WC REST clients, image generation, seeding)

## Common tasks

```bash
npm run test:wp            # verify WordPress app-password auth
npm run test:wc            # verify WooCommerce API + product count
npm run seed:products      # idempotent product/category seeding
node scripts/generate-all-images.mjs   # regenerate any missing images
npm run gen:image -- --name=slug --ratio=4:5 --prompt="..."  # one-off image
docker compose run --rm wpcli wp <command>                   # WP-CLI
```

Image generation uses **Google Gemini** (`GOOGLE_API_KEY` in `.env`, preferred) or OpenRouter (`OPENROUTER_API_KEY` + `IMAGE_MODEL`). Set `IMAGE_MODEL=gemini-3.1-flash-image` for direct Gemini. Run missing color variants with `npm run gen:color-images`. Assets are organized under `wp-content/themes/uniform-lk/assets/generated/images/` (`site/`, `categories/`, `products/{subcategory}/`). Run `npm run organize:images` to migrate legacy flat files. Every asset gets a `.json` provenance sidecar.

## Store configuration

- Currency LKR (`Rs 4,950`), country Sri Lanka only, timezone Asia/Colombo
- Shipping zone "Sri Lanka": Islandwide Delivery (Rs 2,350 / Rs 5,450, then +Rs 200 per 10 items)
- Payments: Direct Bank Transfer only (COD disabled)
- Content: 16 products across 8 industry categories, 10 pages, 4 SEO blog
  posts, sitemap at `/wp-sitemap.xml`
