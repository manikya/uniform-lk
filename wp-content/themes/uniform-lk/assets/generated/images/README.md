# Generated images

AI-generated assets for the Uniform.lk theme. Each `.webp` has a matching `.json`
provenance sidecar (model, prompt, dimensions).

## Layout

```
images/
├── site/                    # Marketing pages (hero, about, banners)
├── categories/              # Shop-by-industry tiles
└── products/
    ├── corporate-shirts/    # Subcategory slug from product-seed.json
    │   ├── product-corporate-oxford-shirt.webp
    │   └── colors/
    │       ├── product-corporate-oxford-shirt-color-navy.webp
    │       └── product-corporate-oxford-shirt-color-white.webp
    ├── hotel-chef-wear/
    └── …
```

Product folders match the `subcategory` field in `prompts/product-seed.json`.
Color variants live under each subcategory's `colors/` folder.

## Commands

```bash
node scripts/organize-product-images.mjs   # move legacy flat files into folders
npm run gen:color-images                   # generate missing color variants
node scripts/generate-product-images.mjs   # generate base product shots
```

Paths are resolved by `scripts/image-paths.mjs`.
