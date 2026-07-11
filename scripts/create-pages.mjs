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
<figure class="wp-block-image size-large"><img src="/wp-content/themes/uniform-lk/assets/generated/images/site/about-team.webp" alt="Uniform.lk production team in Sri Lanka"/></figure>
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
<p>Use our official Uniform.lk measurement chart for shirts, polos, trousers, coveralls and team orders. Download a copy for your staff or view the chart below. When in doubt, order a sample before a bulk purchase — we offer free sampling for corporate accounts.</p>
<!-- /wp:paragraph -->

<!-- wp:shortcode -->
[ul_size_chart]
<!-- /wp:shortcode -->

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
<p>At Uniform.lk, we are dedicated to delivering your orders quickly and securely. We understand the importance of receiving your uniforms on time, and we strive to provide a smooth, efficient delivery experience for all our customers across Sri Lanka.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Order processing time</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Once your order is placed, our team will work diligently to process it. Processing time depends on order quantity and any customization requirements. If there are delays, we will notify you promptly. During processing, you will receive an estimated delivery time for your order.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Shipping rates</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Islandwide delivery is <strong>free</strong> on all orders across Sri Lanka. No minimum order value applies.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Delivery time</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We make every effort to meet estimated delivery times. Factors such as weather conditions, carrier delays, or unforeseen circumstances may affect delivery. We recommend placing your order well in advance to avoid potential delays, particularly during peak seasons.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Islandwide:</strong> 2–4 working days after dispatch</li><li><strong>Colombo express:</strong> 1–2 working days after dispatch</li><li><strong>Bulk orders:</strong> delivery date agreed at order confirmation; phased deliveries to multiple locations can be arranged</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Our delivery partners</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We work with trusted delivery partners, including Daraz Express and Pronto Lanka, to ensure your orders are delivered on time and in perfect condition.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Address accuracy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Please ensure the delivery address you provide is accurate and complete. Uniform.lk is not responsible for delays or non-delivery due to incorrect or incomplete shipping information. If you notice an error after placing your order, contact our customer support team immediately to update the details.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Packaging</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>All orders are carefully packaged to ensure your items arrive in perfect condition.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Contact us</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If you have questions about shipping, delivery times, or need help tracking your order, contact us on <a href="tel:+94777713314">+94 77 771 3314</a> or <a href="mailto:info@uniform.lk">info@uniform.lk</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'returns-exchanges',
    title: 'Returns & Exchanges',
    content: `<!-- wp:paragraph -->
<p>At Uniform.lk, we are committed to providing high-quality products and the best shopping experience. Since many of our products are customized according to your specific needs and designs, they are non-returnable and cannot be used by anyone else. However, if there is a manufacturing defect, we will offer complete assistance in resolving the issue and ensuring the product is corrected.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Return policy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Customized uniforms made to your specifications are generally not eligible for return unless there is a manufacturing defect. If you believe an item is defective, contact us with your order number and photos of the issue so we can assess the case and arrange a replacement where appropriate.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Exchange policy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Exchanges are applicable under the following conditions:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>If you receive a different size than what was ordered</li><li>If you receive a different colour than what was ordered</li><li>If the product has a manufacturing defect</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Exchanges will be accepted within <strong>15 days of purchase</strong> and only if the product is in new condition, with original packaging, tags, and invoice.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">When exchanges will not be processed</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Items that have been worn or washed</li><li>Delays in delivery due to circumstances beyond our control, such as natural disasters, strikes, or disruptions in courier services</li><li>Customized or bulk orders produced after approved sampling, except in cases of manufacturing defect</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Bulk orders and sampling</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For team and corporate orders, we strongly recommend using our free sampling service before production. This lets your staff confirm fit across the size range and reduces the need for post-delivery exchanges.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Contact us</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For any queries, call us on <a href="tel:+94777713314">+94 77 771 3314</a> or email <a href="mailto:support@uniform.lk">support@uniform.lk</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `<!-- wp:paragraph -->
<p><strong>Last updated: June 30, 2026</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>This Privacy Policy describes how Uniforms Designed For Excellency (the "Site", "we", "us", or "our") collects, uses, and discloses your personal information when you visit, use our services, or make a purchase from uniform.lk (the "Site") or otherwise communicate with us regarding the Site (collectively, the "Services"). For purposes of this Privacy Policy, "you" and "your" means you as the user of the Services, whether you are a customer, website visitor, or another individual whose information we have collected pursuant to this Privacy Policy.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Please read this Privacy Policy carefully. By using and accessing any of the Services, you agree to the collection, use, and disclosure of your information as described in this Privacy Policy. If you do not agree to this Privacy Policy, please do not use or access any of the Services.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Changes to this Privacy Policy</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We may update this Privacy Policy from time to time, including to reflect changes to our practices or for other operational, legal, or regulatory reasons. We will post the revised Privacy Policy on the Site, update the "Last updated" date and take any other steps required by applicable law.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How we collect and use your personal information</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>To provide the Services, we collect personal information about you from a variety of sources. The information that we collect and use varies depending on how you interact with us. In addition to the specific uses set out below, we may use information we collect about you to communicate with you, provide or improve the Services, comply with any applicable legal obligations, enforce any applicable terms of service, and to protect or defend the Services, our rights, and the rights of our users or others.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Information we collect directly from you</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Information that you directly submit to us through our Services may include:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Contact details including your name, address, phone number, and email</li><li>Order information including your name, billing address, shipping address, payment confirmation, email address, and phone number</li><li>Account information including your username, password, security questions and other information used for account security purposes</li><li>Customer support information including the information you choose to include in communications with us</li></ul>
<!-- /wp:list -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Information we collect about your usage</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We may automatically collect certain information about your interaction with the Services ("Usage Data"). To do this, we may use cookies, pixels and similar technologies ("Cookies"). Usage Data may include information about how you access and use our Site and your account, including device information, browser information, information about your network connection, your IP address and other information regarding your interaction with the Services.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Information we obtain from third parties</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We may obtain information about you from third parties, including vendors and service providers who may collect information on our behalf, such as companies who support our Site and Services, payment processors who collect payment information to process your payment and fulfil your orders, and partners who collect information when you visit our Site, open or click on emails we send you, or interact with our Services or advertisements.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Cookies</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Like many websites, we use Cookies on our Site. We use Cookies to power and improve our Site and our Services (including to remember your actions and preferences), to run analytics and better understand user interaction with the Services. We may also permit third parties and service providers to use Cookies on our Site to better tailor the services, products and advertising on our Site and other websites.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Most browsers automatically accept Cookies by default, but you can choose to set your browser to remove or reject Cookies through your browser controls. Please keep in mind that removing or blocking Cookies can negatively impact your user experience and may cause some of the Services, including certain features and general functionality, to work incorrectly or no longer be available.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How we disclose personal information</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>In certain circumstances, we may disclose your personal information to third parties for contract fulfilment purposes, legitimate purposes and other reasons subject to this Privacy Policy. Such circumstances may include:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>With vendors or other third parties who perform services on our behalf (e.g., IT management, payment processing, data analytics, customer support, cloud storage, fulfilment and shipping)</li><li>With business and marketing partners to provide services and advertise to you</li><li>When you direct, request us or otherwise consent to our disclosure of certain information to third parties</li><li>With our affiliates or otherwise within our corporate group</li><li>In connection with a business transaction such as a merger or bankruptcy, to comply with any applicable legal obligations, to enforce any applicable terms of service, and to protect or defend the Services, our rights, and the rights of our users or others</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Third party websites and links</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Our Site may provide links to websites or other online platforms operated by third parties. If you follow links to sites not affiliated or controlled by us, you should review their privacy and security policies and other terms and conditions. We do not guarantee and are not responsible for the privacy or security of such sites, including the accuracy, completeness, or reliability of information found on these sites.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Children's data</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The Services are not intended to be used by children, and we do not knowingly collect any personal information about children. If you are the parent or guardian of a child who has provided us with their personal information, you may contact us using the contact details set out below to request that it be deleted.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Security and retention of your information</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Please be aware that no security measures are perfect or impenetrable, and we cannot guarantee "perfect security." In addition, any information you send to us may not be secure while in transit. We recommend that you do not use insecure channels to communicate sensitive or confidential information to us.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>How long we retain your personal information depends on different factors, such as whether we need the information to maintain your account, to provide the Services, comply with legal obligations, resolve disputes or enforce other applicable contracts and policies.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Your rights</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Depending on where you live, you may have some or all of the rights listed below in relation to your personal information. However, these rights are not absolute, may apply only in certain circumstances and, in certain cases, we may decline your request as permitted by law.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Right to Access / Know</li><li>Right to Delete</li><li>Right to Correct</li><li>Right of Portability</li><li>Restriction of Processing</li><li>Withdrawal of Consent</li><li>Managing Communication Preferences</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>You may exercise any of these rights by contacting us using the contact details provided below. We will not discriminate against you for exercising any of these rights.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">International users</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Please note that we may transfer, store and process your personal information outside the country you live in. Your personal information is also processed by staff and third party service providers and partners in these countries.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Contact</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Should you have any questions about our privacy practices or this Privacy Policy, or if you would like to exercise any of the rights available to you, please call or email us at <a href="mailto:uniformlk2@gmail.com">uniformlk2@gmail.com</a> or contact us at Uniforms Designed For Excellency, Templers Road, Dehiwala-Mount Lavinia, 10800, Sri Lanka. You can also reach us at <a href="mailto:info@uniform.lk">info@uniform.lk</a> or <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    content: `<!-- wp:paragraph -->
<p>These Terms and Conditions govern your use of uniform.lk and any purchase from Uniform.lk. By placing an order, you agree to these conditions.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">General considerations and scope</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>S.U.G. INTERNATIONAL (PVT) LTD, trading as Uniform.lk, operates the online store www.uniform.lk (hereinafter "Uniform.lk"). The offerings on this website are exclusively for end users of legal age. Goods will be sold in normal quantities, and these Terms and Conditions apply to all contracts made via uniform.lk as well as all business relationships between Uniform.lk and its customers. We do not accept any other terms unless explicitly stated otherwise. Working days exclude weekends and public holidays.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Use of Uniform.lk</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>By registering as a customer of Uniform.lk, you agree to submit accurate and complete personal data. You are responsible for maintaining the confidentiality of your login details and any other access data.</li><li>You indemnify Uniform.lk from any claims by third parties upon first demand. By submitting content to Uniform.lk, you grant exclusive rights of use, including the right to transfer to third parties for publication and distribution.</li><li>You may not use Uniform.lk for purposes outside its intended use, including disrupting or manipulating the technical processes. Any such actions may result in the immediate revocation of your right to purchase and account termination.</li><li>You may only register and maintain one account at a time.</li><li>Uniform.lk reserves the right to issue warnings, terminate memberships, or delete content if any provisions are violated.</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Contractual partners, language, and conclusion of contract</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>The contractual partner for all transactions on Uniform.lk is S.U.G. INTERNATIONAL (PVT) LTD.</li><li>Contracts are concluded in English, and the Uniform.lk website operates exclusively in English.</li><li>By placing an order and clicking "order" or "buy now," you make a binding contract offer. You will receive a confirmation email after placing your order, but this does not constitute acceptance. Acceptance is confirmed when the goods are shipped.</li><li>In the event of pricing errors due to technical issues, Uniform.lk reserves the right to cancel orders. Any payments made will be refunded promptly.</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Prices and shipping fees</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The prices listed on Uniform.lk at the time of your order apply. These prices exclude taxes, and the final price (including taxes) will be displayed at checkout. For returns and exchanges, please contact Uniform.lk customer support at <a href="mailto:support@uniform.lk">support@uniform.lk</a>. See our <a href="/shipping-delivery/">Shipping &amp; Delivery</a> page for delivery details.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Payments</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Uniform.lk offers credit card, debit card, net banking, and direct bank transfer payments. We reserve the right to exclude certain payment methods for specific goods. Accepted credit cards include Visa, American Express, and Mastercard.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Delivery</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Delivery is made to the shipping address provided. It is your responsibility to ensure delivery is possible during regular working hours.</li><li>Delivery timelines are provided on the product pages. Uniform.lk aims for prompt delivery, but some products may require longer timelines due to availability.</li><li>Uniform.lk is not liable for sourcing risks related to product descriptions. We are only obligated to ship from available stock or stock ordered from suppliers.</li><li>Shipping may also occur from Uniform.lk's own production facility.</li><li>Shipping times may be affected by force majeure events, including strikes, official interventions, or unforeseen business complications. We will communicate such delays promptly.</li><li>Uniform.lk reserves the right to cancel orders due to customer error. Payments made will be refunded or credited depending on the scenario.</li><li>If you notice any transport damage, notify both the deliverer and Uniform.lk as soon as possible.</li><li>All delivery times apply after order confirmation from Uniform.lk.</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Retention of title</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Ownership of goods transfers to the customer upon full payment.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Liabilities</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Uniform.lk is only liable for intent and gross negligence, unless fraudulently concealed damages, damages to health or life, or damages arising from breaches of essential contractual obligations occur.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Service and complaints</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Your satisfaction is important to us. For service inquiries, please contact our customer service team at <a href="mailto:feedback@uniform.lk">feedback@uniform.lk</a>. Uniform.lk includes links to external websites. We are not responsible for their content and do not endorse these websites. If any illegal content is identified, Uniform.lk will remove the corresponding links.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Data security</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>As part of your registration, you will be required to provide personal data. This data is necessary to process orders and is kept confidential. We use the latest encryption techniques for secure payment transactions. See our <a href="/privacy-policy/">Privacy Policy</a> for more detail.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Image rights</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>All image rights on Uniform.lk belong to Uniform.lk or its partners. Unauthorized use is prohibited unless explicit permission is granted.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Cancellation policy</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>We reserve the right to cancel orders for reasons such as stock limitations, inaccuracies in pricing or product information, or any defects in the product. If an order is cancelled after payment has been made, the amount will be refunded.</li><li>If you cancel an order before dispatch, we will refund the full amount. Refunds will be processed through the payment method used during the original transaction.</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>For returns and exchanges, see our <a href="/returns-exchanges/">Returns &amp; Exchanges</a> page.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Final provision</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If any part of this agreement is deemed legally void, the rest of the contract remains valid. The invalid provision will be replaced with a valid one that reflects the original economic purpose. Uniform.lk reserves the right to amend these terms. You will be notified of any changes, and you may object within two weeks. If no objection is raised, the amended terms will be considered accepted.</p>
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
    slug: 'uniform-rentals',
    title: 'Uniform Rentals vs Buying in Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>Searching for uniform rentals in Sri Lanka usually means you need staff clothing quickly, want to control cost, or are comparing rental programmes with buying your own stock. Uniform.lk manufactures and sells professional uniforms — we do not operate a rental fleet — but for most Sri Lankan teams, <strong>buying is the clearer long-term choice</strong>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">When rental seems attractive</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Rental can look useful for short events, temporary contractors, or one-off launches. You avoid holding inventory and someone else handles laundry. The trade-off is ongoing fees, less control over branding quality, and garments that may not match your brand standards week after week.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Why most businesses buy instead</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Brand ownership</strong> — your logo, colours and fit stay consistent across branches</li><li><strong>Lower lifetime cost</strong> — after a few months, owned uniforms usually cost less than recurring rental</li><li><strong>Tax treatment</strong> — company-provided workwear is typically easier to classify as a business expense than open-ended rental fees</li><li><strong>Spare stock</strong> — keep sizes on hand for new hires without waiting on a rental cycle</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">A practical alternative to rental</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If you need speed without a rental contract, order a starter size run from Uniform.lk, embroider your logo, and keep 10% spare stock in your top sizes. Bulk pricing starts from 10+ pieces per style, with free islandwide delivery across Sri Lanka.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Explore the <a href="/shop/">full uniform catalogue</a>, request a <a href="/bulk-orders/">bulk quote</a>, or call <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'uniform-laundry-care',
    title: 'Uniform Laundry & Care Guide for Sri Lankan Teams',
    content: `<!-- wp:paragraph -->
<p>Uniforms only look professional if they survive Sri Lanka’s heat, humidity and frequent washing. Whether you launder in-house or use a commercial laundry, the right fabric choice and wash routine keep colours sharp and seams intact for longer.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Wash temperatures by garment type</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Corporate shirts and polos</strong> — warm wash (30–40°C), mild detergent, hang dry where possible</li><li><strong>Healthcare scrubs</strong> — hotter institutional washes are common; choose colourfast poly-cotton blends</li><li><strong>Chef coats and aprons</strong> — pretreat oil stains; avoid over-drying which hardens fabrics</li><li><strong>Industrial coveralls</strong> — heavy soil needs stronger cycles; reinforce knees and zips at purchase</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Embroidery and logo care</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Turn garments inside out before washing when possible. Avoid harsh bleach on embroidered areas. Matching thread to fabric at production time reduces puckering after repeated laundry cycles.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Replacement planning</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>High-rotation roles (housekeeping, kitchen, ward staff) often need replacement every 12–18 months. Buying slightly better fabric upfront usually costs less than replacing thin garments twice a year.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Need uniforms built for frequent washing? Browse <a href="/shop/">shop uniforms</a> or read our <a href="/corporate-uniform-fabrics-gsm-blends-sri-lanka/">fabric GSM guide</a>. For team orders, use the <a href="/bulk-orders/">bulk orders page</a>.</p>
<!-- /wp:paragraph -->`,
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
    const pageTitle = updated.title?.rendered || updated.title || title;
    console.log(`  = Updated page "${pageTitle}" (id ${updated.id}, slug ${slug})`);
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
    const pageTitle = page.title?.rendered || page.title || slug;
    console.log(`  ${page.id}\t${pageTitle}\t${slug}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
