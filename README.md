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
docker compose up -d        # or: npm run docker:up
open http://localhost:8091
```

Persistence: DB + WP core live in the external Docker volumes
`lanka_uniform_db_data` / `lanka_uniform_wp_core`; themes, plugins and uploads
live in `./wp-content`. **Never run `docker compose down -v`.**

## Project layout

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

Image generation uses **Google Gemini** (`GOOGLE_API_KEY` in `.env`, preferred) or OpenRouter (`OPENROUTER_API_KEY` + `IMAGE_MODEL`). Set `IMAGE_MODEL=gemini-3.1-flash-image` for direct Gemini. Run missing color variants with `npm run gen:color-images`. Every asset gets a `.json` provenance sidecar in `wp-content/themes/uniform-lk/assets/generated/images/`.

## Store configuration

- Currency LKR (`Rs 4,950`), country Sri Lanka only, timezone Asia/Colombo
- Shipping zone "Sri Lanka": Islandwide Delivery (Rs 2,350 / Rs 5,450, then +Rs 200 per 10 items)
- Payments: Direct Bank Transfer only (COD disabled)
- Content: 16 products across 8 industry categories, 10 pages, 4 SEO blog
  posts, sitemap at `/wp-sitemap.xml`
