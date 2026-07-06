# Runtime data (on disk)

All durable state for the local Uniform.lk stack lives under this folder and
`../wp-content/`. Nothing here is required in git except this README and
`.gitkeep` placeholders.

## Layout

| Path | Contents | Survives `docker compose down`? |
|------|----------|----------------------------------|
| `data/database/` | MariaDB data files (products, orders, pages, settings) | Yes |
| `data/wordpress-core/` | WordPress core, `wp-config.php`, `.htaccess` | Yes |
| `wp-content/themes/` | Custom theme (tracked in git) + any other themes | Yes |
| `wp-content/plugins/` | WooCommerce and other plugins | Yes |
| `wp-content/uploads/` | Media library, customer logos, WC logs | Yes |

## Source of truth (in git)

| Path | Contents |
|------|----------|
| `prompts/product-seed.json` | Product catalog definition |
| `prompts/image-prompts.json` | Marketing image prompts |
| `scripts/create-*.mjs` | Page/product/blog seeding scripts |
| `wp-content/themes/uniform-lk/` | Block theme, generated image assets |

Re-run seed scripts after a fresh database to rebuild WooCommerce content from
these files. Uploaded media and DB rows are **not** recreated automatically.

## Setup

```bash
npm run setup:data    # create folders; migrate from old Docker volumes if present
docker compose up -d
```

## Backup

```bash
npm run backup:data   # tarball of database + wp-content/uploads
```

## Do not delete

- `data/database/` — your entire WordPress database
- `data/wordpress-core/` — WordPress installation and config

Safe restart: `docker compose restart` or `docker compose down && docker compose up -d`

Unsafe: `rm -rf data/database` or `docker compose down -v` (if volumes are re-added)
