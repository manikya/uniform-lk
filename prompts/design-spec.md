# Uniform.lk — Theme Design Spec

Custom WordPress **block theme** named `uniform-lk` (folder:
`wp-content/themes/uniform-lk`). Structure mirrors the reference theme at
`/Users/manikya/Documents/Manikya/ravestore.lk/wp-content/themes/lanka-rave`
(theme.json + templates/*.html + parts/*.html + functions.php + assets), but
the visual design is completely different: **bright, clean, professional B2B
ecommerce** — not dark/neon.

Read `prompts/brand-system.md` first for colors, typography, and voice.

## Global rules

- Light theme: white page background, `--cloud #F4F6F9` alternate sections.
- Navy `#152A4A` header/footer and primary buttons; red `#E02B2B` accent CTAs.
- Max content width 1200px; wide sections full-bleed with inner container.
- Border radius 10px on cards/buttons/images; soft shadows
  (`0 4px 20px rgba(21,42,74,.08)`), stronger on hover with subtle
  translateY(-3px) lift transition.
- Buttons: primary = red bg / white text; secondary = navy bg; ghost = white
  with navy border. 600 weight, 8px radius, comfortable padding.
- Eyebrow labels above section headings: 12px, letter-spaced 0.12em, uppercase,
  red.
- Section headings: 32–40px, navy, weight 800.
- Mobile-first responsive; grids collapse 4→2→1. Test at 375px and 1280px.
- Sticky header with subtle shadow after scroll (small JS).
- Smooth reveal-on-scroll animations (IntersectionObserver, CSS transitions,
  subtle 12px translate + fade, no heavy libraries).
- Logo file: copy `uniforlk-logo.webp` from project root into
  `wp-content/themes/uniform-lk/assets/images/logo.webp`. Logo is designed for
  light backgrounds — in the navy header place it inside a white rounded pill,
  or use it in a white header bar (preferred: white header, navy topbar).

## Header (parts/header.html)

1. Topbar (navy, white text, 13px): left "Islandwide delivery across
   Sri Lanka · Bulk discounts for team orders", right "+94 77 771 3314 ·
   info@uniform.lk".
2. Main bar (white, sticky): logo left; nav center/right: Home, Shop,
   Industries (links to the 8 category archives), Bulk Orders, About, Blog,
   Contact; icons right: search, cart (WooCommerce mini cart block).
3. Mobile: hamburger (use the navigation block's built-in overlay).

## Footer (parts/footer.html)

Navy-deep background, light text, 4 columns:
- Brand: logo (white pill), tagline, 2-line blurb, phone/email.
- Shop by Industry: links to all 8 categories.
- Company: About, Bulk Orders, Blog, Contact, Size Guide.
- Help: Shipping & Delivery, Returns & Exchanges, Privacy Policy, Terms.
Bottom strip: "© 2026 Uniform.lk — Uniforms Designed for Excellence. All rights
reserved." + "Made in Sri Lanka 🇱🇰" (text only, keep emoji optional).

## Front page (templates/front-page.html) — section order

1. **Hero** (full-bleed, image `homepage-hero.webp`, dark navy gradient overlay
   left→transparent right): eyebrow "SRI LANKA'S UNIFORM MANUFACTURER", H1
   "Uniforms Designed for Excellence", subline "Corporate, hospitality,
   healthcare and industrial uniforms — manufactured in Sri Lanka, delivered
   islandwide.", buttons: [Shop Uniforms → /shop] (red) and
   [Request a Bulk Quote → /bulk-orders] (white ghost). Min height ~600px.
2. **Trust strip** (white, 4 items with inline SVG icons): Made in Sri Lanka ·
   Bulk discounts up to 25% · Islandwide delivery · Custom embroidery &
   printing.
3. **Shop by Industry** (cloud bg): eyebrow "SHOP BY INDUSTRY", heading
   "Uniforms for every profession", 8 image cards (category tiles from
   `assets/generated/images/category-*.webp`) linking to
   `/product-category/<slug>/`, card shows name + 1-line description + "Shop
   now →".
4. **Featured products** (white): heading "Popular this month", WooCommerce
   `products` block / product collection, 8 products, 4 columns.
5. **Bulk order band** (navy, full-bleed): left heading "Outfitting a team of
   20 — or 2,000?", copy about bulk pricing, sampling and custom branding;
   right red button "Request a Bulk Quote". Background image
   `bulk-order-banner.webp` with navy overlay at ~85%.
6. **Why Uniform.lk** (white): 6 cards — Unique Design, Assured Quality,
   Standard International Sizing, Finest Raw Materials, Countrywide Dispatch,
   After-Sales Support. Short copy for each (rewrite from uniform.lk ideas, do
   not copy verbatim).
7. **How it works** (cloud): 4 numbered steps — 1 Consult & quote, 2 Sampling &
   sizing, 3 Production & branding, 4 Islandwide delivery.
8. **From the blog** (white): latest 3 posts (query loop), image + title +
   excerpt.
9. **Final CTA** (white, centered): "Ready to outfit your team?" + phone,
   email, and WhatsApp-style CTA button (link `https://wa.me/94777713314`).

## Other templates

- `templates/index.html`, `page.html`: clean page with title + content,
  1200px container.
- `templates/single.html` (blog post): centered 760px article, featured image,
  post meta, "More from the blog" query loop at bottom.
- `templates/archive.html` / `home.html` (blog listing): card grid of posts.
- `templates/archive-product.html` + `taxonomy-product_cat.html`: category
  header band (navy, category name + description), WooCommerce product grid
  (4 col), sidebar-free, filters via the WooCommerce blocks if simple.
- `templates/single-product.html`: standard WooCommerce single product blocks;
  under it a "Bulk pricing available" navy info card (embroidery, team orders,
  contact CTA) and related products.
- `templates/404.html`: friendly 404 with search + popular category links.

## functions.php requirements

- Enqueue `assets/css/main.css` and `assets/js/main.js` (defer).
- Theme supports: wp-block-styles, editor-styles, post-thumbnails, title-tag,
  woocommerce (declare `add_theme_support('woocommerce')`).
- **SEO (no plugin):**
  - Meta description tag: per-post excerpt or site tagline fallback.
  - Open Graph + Twitter card tags (title, description, image — featured image
    or hero fallback).
  - JSON-LD: `Organization` + `WebSite` sitewide; `Product` with offers (price,
    LKR, availability) on single products; `BreadcrumbList` on product/category
    pages; `BlogPosting` on posts.
  - Canonical URLs are handled by WP core sitemaps (`/wp-sitemap.xml`) — leave
    enabled.
- Performance: preload hero image on front page only; lazy-load images
  elsewhere (WP default); no external fonts (system stack); no jQuery.
- Escape all output correctly (esc_url, esc_attr, esc_html).

## theme.json

Define the palette (tokens from brand-system.md), font sizes (13/16/20/26/34/
44 fluid), spacing scale, content/wide widths (760/1200/1440), button styles,
and element defaults so editor matches front end.

## style.css header

Theme Name: Uniform LK, Author: Uniform.lk, requires WooCommerce, version
1.0.0, text domain `uniform-lk`.
