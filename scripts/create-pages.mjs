/**
 * Creates published WordPress pages for Uniform.lk and sets front/blog page options.
 *
 * Usage: node scripts/create-pages.mjs
 */
import { wpFetch, requireEnv } from './lib.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

const PAGES = [
  {
    slug: 'about',
    title: 'About Uniform.lk',
    content: `<!-- wp:paragraph -->
<p>Uniform.lk is a Sri Lankan manufacturer and supplier of professional uniforms for corporate teams, hotels, hospitals, factories, schools and security firms. From our state-of-the-art manufacturing facility, we produce garments that meet the practical demands of Sri Lankan workplaces — breathable fabrics for tropical heat, durable construction for daily wear, and international sizing your whole team can rely on.</p>
<!-- /wp:paragraph -->

<!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="/wp-content/themes/uniform-lk/assets/generated/images/about-team.webp" alt="Uniform.lk production team in Sri Lanka"/></figure>
<!-- /wp:image -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Built for Sri Lankan teams</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We work with HR managers, procurement teams and business owners across Colombo, Kandy, Galle and the rest of the island. Whether you are outfitting a bank branch, a hotel front desk or a factory floor, we bring the same attention to detail: strict quality checks at every stage, finest raw materials sourced for longevity, and sizing standards that match international charts.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Quality you can see and feel</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Every garment passes through our in-house quality control before it leaves the facility. Seams, stitching, colour consistency and fit are checked against our specifications — not shipped and hoped for the best. That is how we have earned the trust of teams who reorder season after season.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Islandwide delivery and after-sales support</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We dispatch orders across Sri Lanka with reliable courier partners. Express delivery is available in Colombo. For bulk and corporate accounts, a dedicated account manager handles sampling, sizing coordination and repeat orders. If something is not right, our after-sales team is reachable on <a href="tel:+94777713314">+94 77 771 3314</a> or <a href="mailto:info@uniform.lk">info@uniform.lk</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Uniforms designed for excellence.</strong> That is not just our tagline — it is how we work, every day.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'bulk-orders',
    title: 'Bulk Orders & Corporate Accounts',
    content: `<!-- wp:paragraph -->
<p>Outfit your entire team with consistent, branded uniforms — and save as you scale. Uniform.lk offers tiered bulk pricing, free sampling for corporate accounts, and custom embroidery or logo printing on every garment.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Volume discounts</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>20+ pieces</strong> — preferential bulk rate</li><li><strong>50+ pieces</strong> — enhanced discount</li><li><strong>200+ pieces</strong> — up to 25% off standard pricing</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Exact pricing depends on garment type, fabric and customization. Contact us for a tailored quote — there is no obligation.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What corporate accounts include</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Free sampling so your team can confirm fit before production</li><li>Custom embroidery and logo printing (chest, sleeve, back — your choice)</li><li>Dedicated account manager for reorders and sizing updates</li><li>Flexible delivery schedules for large or phased rollouts</li><li>Consistent colour matching across repeat orders</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How it works</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">1. Consult and quote</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Tell us your team size, roles and branding requirements. We recommend fabrics suited to Sri Lanka's climate and provide a detailed quote within one working day.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">2. Sampling and sizing</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We send sample sizes across your requested range. Your team tries them on, we adjust the size mix, and you approve before we cut a single metre of fabric for production.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">3. Production and branding</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Garments are manufactured at our Sri Lankan facility, quality-checked, and embroidered or printed with your logo. Typical lead time is 10–14 working days for standard bulk orders.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">4. Islandwide delivery</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Finished orders are packed by size and dispatched across Sri Lanka. We can deliver to a single address or split shipments to multiple branches.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Get started</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Call <a href="tel:+94777713314">+94 77 771 3314</a>, email <a href="mailto:info@uniform.lk">info@uniform.lk</a>, or message us on <a href="https://wa.me/94777713314">WhatsApp</a>. Tell us your team size and we will put together a quote.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'contact',
    title: 'Contact Us',
    content: `<!-- wp:paragraph -->
<p>We are here to help with product questions, bulk quotes, sizing and order tracking. Reach us during business hours and we will respond promptly.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Get in touch</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Phone:</strong> <a href="tel:+94777713314">+94 77 771 3314</a></li><li><strong>Email:</strong> <a href="mailto:info@uniform.lk">info@uniform.lk</a></li><li><strong>WhatsApp:</strong> <a href="https://wa.me/94777713314">+94 77 771 3314</a></li><li><strong>Address:</strong> Colombo, Sri Lanka</li><li><strong>Hours:</strong> Monday – Saturday, 8.30am – 5.30pm</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>For bulk and corporate enquiries, mention your team size and industry so we can connect you with the right account manager.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'size-guide',
    title: 'Size Guide',
    content: `<!-- wp:paragraph -->
<p>Uniform.lk uses international sizing standards (XS through 5XL). Use the charts below for shirts and polos. For trousers and coveralls, waist measurements apply. When in doubt, order a sample before a bulk purchase — we offer free sampling for corporate accounts.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Shirts and polos</h2>
<!-- /wp:heading -->

<!-- wp:html -->
<table>
<thead>
<tr><th>Size</th><th>Chest (inches)</th><th>Waist (inches)</th></tr>
</thead>
<tbody>
<tr><td>XS</td><td>34–36</td><td>28–30</td></tr>
<tr><td>S</td><td>36–38</td><td>30–32</td></tr>
<tr><td>M</td><td>38–40</td><td>32–34</td></tr>
<tr><td>L</td><td>40–42</td><td>34–36</td></tr>
<tr><td>XL</td><td>42–44</td><td>36–38</td></tr>
<tr><td>2XL</td><td>44–46</td><td>38–40</td></tr>
<tr><td>3XL</td><td>46–48</td><td>40–42</td></tr>
<tr><td>4XL</td><td>48–50</td><td>42–44</td></tr>
<tr><td>5XL</td><td>50–52</td><td>44–46</td></tr>
</tbody>
</table>
<!-- /wp:html -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How to measure</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Chest</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Measure around the fullest part of the chest, keeping the tape level under the arms and across the shoulder blades. Breathe normally — do not pull the tape tight.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Waist</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Measure around the natural waistline, typically just above the navel. For trousers, measure where you normally wear your belt.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Tips for team orders</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Measure over the undergarments staff will wear on duty</li><li>Record measurements for each person rather than guessing from casual clothing size</li><li>Request a sample in the most common size before committing to a bulk order</li><li>Contact us on <a href="tel:+94777713314">+94 77 771 3314</a> if you need help with a mixed size run</li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'shipping-delivery',
    title: 'Shipping & Delivery',
    content: `<!-- wp:paragraph -->
<p>Uniform.lk delivers across Sri Lanka. Whether you are ordering a single polo or uniforms for an entire hotel team, we pack carefully and dispatch through reliable courier partners.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Delivery times</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Islandwide:</strong> 2–4 working days after dispatch</li><li><strong>Colombo express:</strong> 1–2 working days after dispatch</li><li><strong>Bulk orders:</strong> delivery date agreed at order confirmation; we can arrange phased deliveries to multiple locations</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Shipping rates</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>1–10 items:</strong> Rs 2,350</li><li><strong>11–30 items:</strong> Rs 5,450</li><li><strong>31+ items:</strong> Rs 5,450 plus Rs 200 for each additional 10 items</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Shipping is calculated at checkout based on the total quantity in your order.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Order tracking</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Once your order is dispatched, you will receive a confirmation with tracking details where available. For questions about delivery status, contact us on <a href="tel:+94777713314">+94 77 771 3314</a> or <a href="mailto:info@uniform.lk">info@uniform.lk</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'returns-exchanges',
    title: 'Returns & Exchanges',
    content: `<!-- wp:paragraph -->
<p>We want every member of your team to be comfortable in their uniform. If the size is not right, we will help you exchange it — provided the garment is unworn and in its original condition.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">14-day exchange policy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Individual orders may be exchanged within 14 days of delivery for a different size, subject to stock availability. Items must be unworn, unwashed and have all original tags attached.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Size exchanges</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Contact us at <a href="mailto:info@uniform.lk">info@uniform.lk</a> or <a href="tel:+94777713314">+94 77 771 3314</a> with your order number and the size you need. We will arrange the exchange and provide return instructions. Exchange shipping may apply.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Bulk orders and sampling</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For team and corporate orders, we strongly recommend using our free sampling service before production. This lets your staff confirm fit across the size range and reduces the need for post-delivery exchanges. Bulk orders placed after approved sampling are generally not eligible for size exchanges unless there is a manufacturing defect.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Defective items</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If you receive a garment with a manufacturing fault, contact us within 7 days with a photo of the issue. We will replace the item at no charge.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `<!-- wp:paragraph -->
<p>Uniform.lk ("we", "us") operates uniform.lk. This policy explains how we collect, use and protect your personal information when you browse our website or place an order.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Information we collect</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>When you place an order or contact us, we may collect your name, email address, phone number, delivery address, company name and payment-related details necessary to fulfil your order. We also collect standard website analytics (pages visited, device type) to improve our service.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How we use your information</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>To process and deliver your orders</li><li>To communicate about your order, quotes or account</li><li>To improve our website and product range</li><li>To send marketing communications only if you have opted in</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Sharing your information</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We do not sell your personal data. We share information only with service providers who help us operate the business — for example, courier companies for delivery and payment processors for transactions. These parties are required to handle your data securely.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Data retention and security</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We retain order records as required for accounting and legal purposes. We take reasonable technical and organisational measures to protect your data against unauthorised access.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Your rights</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>You may request access to, correction of, or deletion of your personal data by emailing <a href="mailto:info@uniform.lk">info@uniform.lk</a>. We will respond within a reasonable timeframe.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Changes to this policy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We may update this policy from time to time. The current version will always be published on this page. Last updated: July 2026.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    content: `<!-- wp:paragraph -->
<p>These terms govern your use of uniform.lk and any purchase from Uniform.lk. By placing an order, you agree to these conditions.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Pricing and currency</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>All prices are listed in Sri Lankan Rupees (LKR) unless stated otherwise. Prices include applicable taxes where required. We reserve the right to adjust prices; orders already confirmed at checkout are honoured at the agreed price.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Order acceptance</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Your order is an offer to purchase. We confirm acceptance when we send an order confirmation email or begin processing your order. We may decline orders due to stock unavailability, pricing errors or suspected fraud.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Payment</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We accept cash on delivery and direct bank transfer. Bank transfer orders are processed once payment is verified. For bulk and corporate accounts, payment terms may be agreed separately in writing.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Delivery</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Delivery times are estimates, not guarantees. Risk of loss passes to you upon delivery to the address provided. See our <a href="/shipping-delivery/">Shipping &amp; Delivery</a> page for rates and timelines.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Custom and bulk orders</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Custom embroidery, logo printing and bulk orders are subject to separate quotes and lead times agreed before production. Approved samples form the basis of the production order. Changes after approval may incur additional charges.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Limitation of liability</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Our liability is limited to the value of the goods purchased. We are not liable for indirect or consequential losses, including lost profits or business interruption, except where prohibited by law.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Governing law</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>These terms are governed by the laws of Sri Lanka. Disputes shall be subject to the jurisdiction of the courts of Sri Lanka.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Questions? Contact <a href="mailto:info@uniform.lk">info@uniform.lk</a> or <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'blog',
    title: 'Blog',
    content: '',
  },
  {
    slug: 'home',
    title: 'Home',
    content: '',
  },
];

async function findPageBySlug(slug) {
  const pages = await wpFetch(`/wp/v2/pages?slug=${encodeURIComponent(slug)}&status=any`);
  return pages[0] || null;
}

async function upsertPage({ slug, title, content }) {
  const existing = await findPageBySlug(slug);
  const body = { title, slug, content, status: 'publish' };
  if (existing) {
    const updated = await wpFetch(`/wp/v2/pages/${existing.id}`, { method: 'POST', body });
    console.log(`  = Updated page "${title}" (id ${updated.id}, slug ${slug})`);
    return updated;
  }
  const created = await wpFetch('/wp/v2/pages', { method: 'POST', body });
  console.log(`  + Created page "${title}" (id ${created.id}, slug ${slug})`);
  return created;
}

async function main() {
  console.log('Creating pages...');
  const pages = {};
  for (const page of PAGES) {
    pages[page.slug] = await upsertPage(page);
  }

  const homeId = pages.home.id;
  const blogId = pages.blog.id;

  console.log(`Setting front page to Home (id ${homeId})...`);
  await wpFetch('/wp/v2/settings', {
    method: 'POST',
    body: {
      show_on_front: 'page',
      page_on_front: homeId,
      page_for_posts: blogId,
    },
  });

  console.log('\n=== Pages created ===');
  for (const [slug, page] of Object.entries(pages)) {
    console.log(`  ${page.id}\t${page.title.rendered || page.title}\t${slug}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
