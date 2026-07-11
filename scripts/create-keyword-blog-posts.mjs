/**
 * Keyword-driven SEO posts with cited facts (ATP / FindQuestions themes).
 *
 * Usage: node scripts/create-keyword-blog-posts.mjs
 */
import { wpFetch, requireEnv } from './lib.mjs';
import { uploadMedia } from './upload-media.mjs';
import { imagePaths } from './image-paths.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

const POSTS = [
  {
    slug: 'best-fabric-staff-uniforms-sri-lanka-climate',
    title: 'Best Fabric for Staff Uniforms in Sri Lanka’s Climate',
    excerpt:
      'What fabric actually works in Colombo heat and humidity — poly-cotton ratios, GSM, colour, and heat-stress guidance backed by climate data and occupational health sources.',
    image: 'blog-fabric-tropical-climate',
    imageAlt: 'Breathable poly-cotton uniform fabric samples for Sri Lanka’s tropical climate',
    content: `<!-- wp:paragraph -->
<p>If your team works in Sri Lanka, fabric choice is not a style preference — it is a comfort and productivity decision. Colombo’s climate is warm and humid year-round: research on metropolitan office buildings reports mean monthly temperatures roughly in the mid-to-high 20s °C, with relative humidity commonly around 70–80% (and higher in monsoon months). That combination slows sweat evaporation, so a uniform that feels fine in a dry air-conditioned lobby can feel heavy on a gate post, kitchen pass, or mid-day delivery run.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What the climate demands from fabric</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Occupational heat-stress guidance is consistent across tropical workplaces: prefer <strong>lightweight, breathable, light-coloured clothing</strong> that supports sweat evaporation, and avoid unnecessarily heavy or impermeable layers when safety rules allow. Singapore’s Ministry of Manpower heat-stress circular and international occupational heat guidance both emphasise loose, light-coloured, breathable work clothing as a practical control — alongside hydration and rest breaks.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>For uniforms, that translates into three practical rules:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Weight (GSM)</strong> — lighter cloth for outdoor and mixed indoor–outdoor roles; slightly heavier cloth only where structure or durability is required</li><li><strong>Fibre blend</strong> — balance cotton comfort with polyester durability and faster drying</li><li><strong>Colour</strong> — lighter colours reflect radiant heat better for outdoor posts; darker colours hide stains for kitchens and industrial roles</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Poly-cotton: why most staff uniforms use it</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Industry fabric guides for workwear consistently recommend poly-cotton blends because they combine cotton’s softness and airflow with polyester’s strength, wrinkle resistance, and faster drying. Common commercial ratios are <strong>65/35</strong> (more durable, easier care) and <strong>50/50</strong> (more cotton feel and moisture absorption). Pure cotton can feel nicer on day one, but in high humidity it holds sweat longer and creases faster — a problem for teams that wash uniforms daily.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Textile research on tropical combat uniforms has also noted that pure cotton is not always optimal for thermal comfort in hot-humid climates, and that fibre structure, porosity, and finishing matter as much as the fibre name on the label. For procurement, that means: ask for blend %, GSM, and a wash sample — not just “cotton shirt.”</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Practical GSM ranges for Sri Lankan roles</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>150–180 GSM</strong> — dress shirts, nurse tunics, spa tops, lightweight blouses for AC offices and guest-facing indoor roles</li><li><strong>180–220 GSM</strong> — polos, duty shirts, many hospitality and security tops (structure without excessive heat load)</li><li><strong>220–280+ GSM</strong> — chef coats, work trousers, coveralls, and garments that need abrasion resistance</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>A useful field test: have two staff wear candidate fabrics through a normal shift that includes outdoor transit. If the garment is still damp and heavy after an hour in humidity, it will fail your laundry cycle and your team’s patience.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Role-by-role recommendations</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Corporate / retail (mostly AC)</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Prioritise appearance retention: 160–180 GSM cotton or poly-cotton shirts, poly-viscose trousers. Wrinkle resistance matters more than maximum breathability because staff spend most of the day indoors.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Hotel front office &amp; F&amp;B floor</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Mixed environments — lobby AC, then outdoor arrivals. Poly-cotton shirts/vests around 180–220 GSM, with embroidery that does not stiffen the chest panel. See our <a href="/hotel-uniforms-by-role-sri-lanka/">hotel uniforms by role guide</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Kitchen</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Heat from equipment dominates. Heavier drill or poly-cotton chef coats are normal; focus on fit that allows airflow at the neck and sleeves, and plan spare aprons per shift.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Healthcare</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Scrubs and tunics need frequent hot washes. Poly-cotton at mid GSM is the usual compromise. Infection-control literature also stresses that work attire should withstand institutional laundering and should not be treated like casual clothing — see our <a href="/nurse-scrub-lab-coat-buying-guide-sri-lanka/">nurse, scrub and lab coat buying guide</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Buying checklist</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Confirm blend % and GSM on the quote, not only the product photo</li><li>Order a washable sample before bulk</li><li>Match colour to role (light for outdoor heat; dark for stain-prone work)</li><li>Plan two sets per full-time staff member in tropical laundry cycles</li><li>Approve embroidery on the actual fabric — dense logos can reduce breathability locally</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Browse breathable options in our <a href="/shop/">catalogue</a>, or request fabric advice with your headcount on the <a href="/bulk-orders/">bulk orders page</a>. Call <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Pathirana, S.M. et al. “Heat Stress Pattern in Conditioned Office Buildings… in Metropolitan Colombo.” <em>Buildings</em> 9(2):35 (2019). <a href="https://doi.org/10.3390/buildings9020035" target="_blank" rel="noopener">doi:10.3390/buildings9020035</a></li><li>Singapore Ministry of Manpower. Circular on managing heat stress in the workplace (workers should wear loose-fitting, light-coloured clothing in hot environments).</li><li>Global Heat Health Information Network / occupational heat guidance — employers should provide loose, light-coloured, breathable work clothing where appropriate.</li><li>Knowing Fabric. “The Ultimate Guide to Poly-Cotton for Workwear and Uniforms” — common 65/35 and 50/50 blends for durability vs comfort. <a href="https://knowingfabric.com/ultimate-guide-to-poly-cotton-workwear-uniforms/" target="_blank" rel="noopener">knowingfabric.com</a></li><li>Textile Research Journal (2025). User feedback and textile analysis of thermal comfort factors of Royal Brunei Armed Forces uniforms in a tropical climate — notes limits of pure cotton and importance of fabric structure. <a href="https://doi.org/10.1177/00405175251343323" target="_blank" rel="noopener">doi:10.1177/00405175251343323</a></li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'custom-uniform-cost-guide-sri-lanka',
    title: 'How Much Do Custom Work Uniforms Cost in Sri Lanka?',
    excerpt:
      'A practical cost guide for small businesses — garment prices, embroidery, MOQs, spare stock, and what actually drives the quote for custom staff uniforms in Sri Lanka.',
    image: 'blog-custom-uniform-cost',
    imageAlt: 'Custom staff shirts with embroidery setup for bulk uniform costing in Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>One of the most common questions from small business owners is simple: <strong>how much do custom work uniforms actually cost?</strong> The honest answer is a range — because a polo with a small chest logo for a café team is a different project from embroidered front-office vest sets for a 40-room hotel. This guide breaks the quote into parts you can budget against, using current Uniform.lk catalogue prices as real anchors (LKR, islandwide delivery available on qualifying orders).</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What you are paying for</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Base garment</strong> — fabric, cut, sewing quality</li><li><strong>Branding</strong> — embroidery or print setup + per-piece application</li><li><strong>Size run complexity</strong> — more sizes and gender-specific cuts increase sampling and waste risk</li><li><strong>Quantity</strong> — unit price falls as you cross bulk tiers (typically 10 / 20 / 50 / 100+)</li><li><strong>Spare stock</strong> — 10% extra in common sizes for new hires (often forgotten, then expensive later)</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Current price anchors from Uniform.lk</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>These are live single-unit catalogue prices at the time of writing (check the product page for updates):</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><a href="/product/teamwear-pique-polo/">TeamWear Pique Polo</a> — <strong>Rs 2,950</strong></li><li><a href="/product/scholar-classic-school-shirt/">Scholar Classic School Shirt</a> — <strong>Rs 2,450</strong></li><li><a href="/product/careplus-nurse-tunic/">CarePlus Nurse Tunic</a> — <strong>Rs 4,950</strong></li><li><a href="/product/medicare-classic-scrub-set/">MediCare Classic Scrub Set</a> — <strong>Rs 5,950</strong></li><li><a href="/product/purecare-lab-coat/">PureCare Lab Coat</a> — <strong>Rs 5,450</strong></li><li><a href="/product/cinnamon-executive-chef-coat/">Cinnamon Executive Chef Coat</a> — <strong>Rs 6,950</strong></li><li><a href="/product/lagoon-front-office-vest-set/">Lagoon Front Office Vest Set</a> — <strong>Rs 7,450</strong></li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>For a small café ordering 12 polos with left-chest embroidery, a realistic planning band is often <strong>base garment + branding</strong>, then less per unit once you hit the next bulk tier. For a clinic ordering scrub sets for 20 nurses, budget the set price × headcount × 2 (two sets each) before you negotiate volume.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">MOQs and when custom makes sense</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Fully custom colourways and patterns need higher minimums because fabric dyeing and cutting waste must be absorbed. Logo embroidery on stock styles is usually viable from smaller runs — Uniform.lk bulk pricing starts from <strong>10+ pieces per style</strong>, with clearer savings at 20, 50 and 100+.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Custom is worth it when:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>You need brand colours and a consistent look across branches</li><li>Staff turnover is moderate and you will reorder the same size run</li><li>Guest-facing roles need embroidery that survives weekly washing</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Stock styles with embroidery are usually better when:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>You need uniforms in under two weeks</li><li>Headcount is under 10 and may change soon</li><li>You are testing a first uniform programme before a full brand rollout</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Hidden costs buyers miss</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Wrong sizes</strong> — exchanges and reorders cost more than a proper measurement survey</li><li><strong>One set only</strong> — in Sri Lanka’s laundry reality, one set means staff wear damp or stained garments</li><li><strong>Artwork delays</strong> — low-resolution logos force redraws; send vector files (AI/EPS/SVG/PDF)</li><li><strong>No spare stock</strong> — new hires wait weeks looking inconsistent</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">A simple budget worksheet</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For each role: <em>(garment unit price × sets per person × headcount) + embroidery + 10% spare in top sizes</em>. Example: 15 F&amp;B staff × 2 polos × Rs 2,950 = Rs 88,500 in garments alone, before branding and spares.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Want a line-item quote? Use <a href="/bulk-orders/">bulk orders</a>, read <a href="/planning-bulk-uniform-order-timeline/">how to plan a bulk order</a>, or call <a href="tel:+94777713314">+94 77 771 3314</a> with industry, headcount and logo file.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References &amp; sources</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Live Uniform.lk product prices (WooCommerce catalogue) — polo, scrub set, lab coat, chef coat, front-office vest set, school shirt (retrieved for this article; confirm on product pages before ordering).</li><li>Uniform.lk bulk tiers and sampling practice — see <a href="/bulk-orders/">bulk orders</a> and <a href="/perfect-uniform-fit-for-your-team/">fit guide</a>.</li><li>FindQuestions / buyer-intent themes: “How much do custom work uniforms cost?” and employer vs employee payment questions — answered here from a Sri Lankan procurement angle.</li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'hotel-uniforms-by-role-sri-lanka',
    title: 'Hotel Uniforms by Role: Front Desk, Housekeeping & F&B in Sri Lanka',
    excerpt:
      'What each hotel department should wear in Sri Lanka — fabrics, colours, branding and real catalogue price anchors for front office, housekeeping and food &amp; beverage teams.',
    image: 'blog-hotel-uniforms-by-role',
    imageAlt: 'Hotel front desk, housekeeping and chef uniforms by role in Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>Guests judge a Sri Lankan hotel in seconds — and the first human signal is usually the uniform. Front desk, housekeeping and F&amp;B need different garments for different heat loads, stain risks and guest proximity. One generic polo for every department looks cheap and wears out unevenly. This guide maps uniforms by role, with practical fabric notes for tropical properties and live price anchors from Uniform.lk.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Front office &amp; concierge</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>This is your brand billboard. Guests expect structure: collar that holds shape, clean embroidery, colours that match the lobby palette. Air-conditioned lobbies allow slightly more formal fabrics, but staff still step outside for arrivals — so avoid heavy fully-lined jackets for all-day wear in lowland resorts.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Typical kit</strong> — tailored shirt + vest or blazer option; name badge; dark trousers</li><li><strong>Fabric</strong> — poly-cotton or poly-viscose, ~180–220 GSM for shirts/vests</li><li><strong>Price anchor</strong> — <a href="/product/lagoon-front-office-vest-set/">Lagoon Front Office Vest Set</a> at <strong>Rs 7,450</strong></li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Housekeeping &amp; floors</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Housekeeping walks kilometres per shift, handles chemicals and linen, and works in corridors that are warmer than the lobby. Prioritise mobility, stain resistance and easy laundering over formal structure. Soft tunics or practical shirts in brand colours, with comfortable trousers and a clear footwear policy, outperform fashion cuts.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Typical kit</strong> — tunic or polo, durable trousers, optional apron for room attendants</li><li><strong>Fabric</strong> — poly-cotton that survives daily warm washes; mid GSM</li><li><strong>Tip</strong> — order two full sets per attendant; one set means visible fatigue by week two</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Food &amp; beverage floor</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Wait staff and hosts need a sharp look that still allows reaching, carrying and long standing shifts. Darker colours hide minor marks between services; lighter resort looks need stricter spare-apron discipline.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Typical kit</strong> — service shirt or blouse, trousers/skirt per brand standard, bistro apron</li><li><strong>Price anchors</strong> — <a href="/product/teamwear-pique-polo/">TeamWear Pique Polo</a> <strong>Rs 2,950</strong>; <a href="/product/cinnamon-bistro-apron/">Cinnamon Bistro Apron</a> <strong>Rs 3,450</strong></li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Kitchen &amp; culinary</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Kitchens combine radiant heat, steam and aggressive laundry. Chef coats, trousers, caps and aprons should be specified separately from guest-facing kits. Double-breasted coats remain the industry default for protection and a professional line.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><a href="/product/cinnamon-executive-chef-coat/">Cinnamon Executive Chef Coat</a> — <strong>Rs 6,950</strong></li><li><a href="/product/brigade-chef-trousers/">Brigade Chef Trousers</a> — <strong>Rs 4,950</strong></li><li><a href="/product/brigade-chef-cap-bandana/">Brigade Chef Cap &amp; Bandana Set</a> — <strong>Rs 1,750</strong></li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Security at the hotel gate</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Gate and lobby security sit between hospitality and safety. Navy/black duty shirts with clear “Security” identification build guest trust without looking industrial. See our dedicated <a href="/security-uniforms-hotels-events-sri-lanka/">security uniforms for hotels &amp; events</a> guide.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Property rollout checklist</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Audit headcount by department and shift (not just total staff)</li><li>Keep one colour story across departments; vary cut and fabric by role</li><li>Sample front-office and chef coats first — highest guest visibility and heat stress</li><li>Approve embroidery placement before bulk (chest for guest-facing; smaller marks for BOH)</li><li>Hold 10–15% spare stock before peak tourism weeks</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Explore the full <a href="/product-category/hotel-hospitality-uniforms/">hotel &amp; hospitality range</a>, or request a property quote via <a href="/bulk-orders/">bulk orders</a> / <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Uniform.lk live catalogue prices for Lagoon Front Office Vest Set, TeamWear Pique Polo, Cinnamon Executive Chef Coat, Brigade Chef Trousers, Cinnamon Bistro Apron (confirm on product pages).</li><li>Climate context for mixed indoor/outdoor hospitality roles — Colombo warm-humid conditions summarised in Pathirana et al., <em>Buildings</em> (2019). <a href="https://doi.org/10.3390/buildings9020035" target="_blank" rel="noopener">doi:10.3390/buildings9020035</a></li><li>AnswerThePublic / search themes: durable hospitality staff uniforms, hotel staff uniforms, wait/kitchen/catering staff uniforms.</li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'nurse-scrub-lab-coat-buying-guide-sri-lanka',
    title: 'Nurse Uniforms, Scrubs & Lab Coats in Sri Lanka: A Buying Guide',
    excerpt:
      'What clinics and hospitals should specify for nurse tunics, scrub sets and lab coats — hygiene evidence, wash rules, colour coding and current Uniform.lk price anchors.',
    image: 'blog-nurse-scrubs-lab-coats',
    imageAlt: 'Nurse in scrubs and clinician in a lab coat in a Sri Lankan hospital corridor',
    content: `<!-- wp:paragraph -->
<p>Healthcare uniforms are infection-control tools as much as branding. Whether you run a private clinic in Colombo or supply a ward team, the buying decision should cover fabric wash tolerance, change frequency, and whether garments stay on premises — not only colour and price. This guide summarises evidence-based uniform practice and current Uniform.lk anchors for nurse tunics, scrub sets and lab coats.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Why scrub and tunic policy matters</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Hospital infection-control literature treats staff attire as a potential vehicle for microbes. Reviews note that workwear can become contaminated during a shift, that pathogens can persist on textiles, and that uniforms should be made of material able to withstand high-temperature institutional washing. Practical policies commonly include: change daily (or when soiled), do not wear clinical attire for shopping or public transport, and prefer approved laundry processes over ad-hoc home washing for high-risk settings.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Local training standards reflect the same hygiene logic. The Faculty of Medicine, University of Kelaniya dress-code guidance for clinical settings states that scrub suits should be clean and neat, worn with closed-toe non-slip shoes, and <strong>should not be worn outside hospital and faculty premises</strong> (for example when shopping or on public transport).</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What to buy for each role</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Nurse tunics</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Tunics suit ward and clinic nurses who need pockets, modest coverage and easy movement. Choose poly-cotton that survives frequent warm washes without severe fading.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Price anchor:</strong> <a href="/product/careplus-nurse-tunic/">CarePlus Nurse Tunic</a> — <strong>Rs 4,950</strong></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Scrub sets</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Top + trouser sets are the workhorse for many clinical teams. Mid-weight poly-cotton (often ~150–180 GSM) balances comfort in tropical wards with laundry durability. Colour-coding by department helps patients identify roles quickly — a practice increasingly used in larger Sri Lankan hospitals.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Price anchor:</strong> <a href="/product/medicare-classic-scrub-set/">MediCare Classic Scrub Set</a> — <strong>Rs 5,950</strong></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Lab coats</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Lab coats for doctors, pharmacists and lab staff should look professional without trapping heat. Knee-length coats for rounds; shorter options for counters. Embroidered name/department marks help patient communication — studies of patient preference have long associated formal clinical attire with perceived professionalism (while hygiene policy still requires regular changing).</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Price anchor:</strong> <a href="/product/purecare-lab-coat/">PureCare Lab Coat</a> — <strong>Rs 5,450</strong></p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Procurement checklist for clinics &amp; hospitals</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Specify wash temperature expectations with your laundry partner before ordering</li><li>Buy <strong>two sets minimum</strong> per full-time clinical staff member</li><li>Keep a central size stock for locums and students</li><li>Ban wearing scrubs off-site in your staff handbook (aligns with medical-school clinical guidance)</li><li>Document batch/colour for reorders so year-two stock matches year-one</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Browse the <a href="/product-category/healthcare-uniforms/">healthcare uniform range</a>, read the broader <a href="/healthcare-uniform-hygiene-guide-sri-lanka/">hygiene guide</a>, or request volume pricing via <a href="/bulk-orders/">bulk orders</a> / <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Andersen, B.M. “Staff Uniforms and Uniform Policy.” In <em>Prevention and Control of Infections in Hospitals</em> (2019). PMC open chapter — contamination risk, daily change, and wash resistance guidance. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7120458/" target="_blank" rel="noopener">PMC7120458</a></li><li>Faculty of Medicine, University of Kelaniya. Dress code for medical and health professional undergraduate students (clinical scrub guidelines, incl. not wearing scrubs outside premises). <a href="https://medicine.kln.ac.lk/images/dresscode/faculty-dress-code-final-6th-feb-2024.pdf" target="_blank" rel="noopener">PDF</a></li><li>Munoz-Price et al. Associations between bacterial contamination of healthcare workers’ hands and contamination of white coats and scrubs. <em>Am J Infect Control</em> (cited in uniform-policy literature).</li><li>Uniform.lk catalogue prices for CarePlus Nurse Tunic, MediCare Classic Scrub Set, PureCare Lab Coat (confirm on product pages).</li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'school-uniform-sri-lanka-price-ordering-guide',
    title: 'School Uniforms in Sri Lanka: Price Guide &amp; How to Order',
    excerpt:
      'How school uniform buying works in Sri Lanka — government free-material programme vs private/international school orders, typical ready-made prices, sizing and ordering steps.',
    image: 'blog-school-uniform-ordering',
    imageAlt: 'Folded white school shirts and navy trousers ready for ordering in Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>Parents and school administrators searching for <strong>school uniform Sri Lanka price list</strong> usually mean one of two things: government-issued free uniform <em>material</em>, or ready-made garments for private, international or extra sets. Mixing those up causes confusion. This guide separates the systems and gives practical ordering advice with current Uniform.lk price anchors.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">1) Government free uniform materials (state &amp; aided schools)</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For government and government-aided schools (and approved pirivena students), the Ministry of Education runs a free school uniform <strong>materials</strong> programme — cloth packets allocated by grade, gender and category, not always a finished stitched uniform from a shop.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>For the 2026 academic year, Circular <strong>No. 02/2026</strong> (issued 30 January 2026) sets distribution rules. Reporting around the programme noted that more than <strong>4.4 million students</strong> were due to receive free uniform materials, supported by a large cloth grant (reported as about <strong>11.484 million metres</strong> from the People’s Republic of China). Distribution guidance typically requires parent/guardian signatures for Grades 1–5 and student signatures for Grades 6–13, with principals responsible for records.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Meter quantities and material codes vary by grade and gender — schools should follow the circular annexes / official tables rather than informal price lists. Clergy student allocations have been publicly summarised in education reporting (for example junior vs senior robe-material meter bands).</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">2) Ready-made uniforms (private, international, extras)</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Private schools, international schools, and families buying spare sets usually purchase ready-made shirts, trousers, skirts and sports kits. Prices depend on fabric, school-specific colours, and whether badges are embroidered.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Current Uniform.lk anchors:</strong></p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><a href="/product/scholar-classic-school-shirt/">Scholar Classic School Shirt</a> — <strong>Rs 2,450</strong></li><li><a href="/product/scholar-school-trousers-skirt/">Scholar School Trousers &amp; Skirt</a> — <strong>Rs 2,950</strong></li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>A basic shirt + bottom set from these anchors is roughly <strong>Rs 5,400</strong> before badges, house colours or sports kits. International schools with custom colours or special weaves will quote higher — ask for fabric GSM and a size sample before a whole-class order.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How schools should order (admin checklist)</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Confirm whether you need <strong>material only</strong> (MoE programme) or <strong>stitched garments</strong> (supplier order)</li><li>Collect measurements or size surveys by grade — do not guess from last year’s leftovers alone</li><li>Approve badge embroidery artwork early (vector logo)</li><li>Order spare stock in the most common sizes for mid-year admissions</li><li>For tropical wear, prefer poly-cotton shirts that survive frequent washing without severe fading</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Parent tips</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Buy at least two sets if the child wears the uniform five days a week</li><li>Check the school’s exact shade — “white” and “cream” are not interchangeable under morning assembly light</li><li>Label garments; lost-property rates spike in Term 1</li><li>Use the <a href="/size-guide/">size guide</a> rather than fashion-brand sizes</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Explore <a href="/product-category/school-uniforms/">school uniforms</a>, request a class or school quote on <a href="/bulk-orders/">bulk orders</a>, or call <a href="tel:+94777713314">+94 77 771 3314</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Ministry of Education Circular No. 02/2026 — Programme of providing free School Uniform Materials (2026). Summaries: <a href="https://www.guruwaraya.lk/2026/02/school-uniform-circular-2026.html" target="_blank" rel="noopener">guruwaraya.lk</a>; distribution plan reporting on TeachMore.</li><li>Daily Mirror (8 Jan 2026 reporting): over 4.4 million students to receive free school uniforms; ~11.484 million metres of cloth grant noted. <a href="https://www.dailymirror.lk/breaking-news/Over-4-4-million-students-to-receive-free-school-uniforms-in-January/108-329846" target="_blank" rel="noopener">dailymirror.lk</a></li><li>Sunday Times education reporting on MoE uniform-material distribution controls (signatures, audit trail).</li><li>Uniform.lk catalogue prices for Scholar Classic School Shirt and Scholar School Trousers &amp; Skirt (confirm on product pages).</li></ul>
<!-- /wp:list -->`,
  },
  {
    slug: 'el-nino-heat-staff-uniforms-fabric-sri-lanka',
    title: 'El Niño Heat & Staff Uniforms: Choosing Fabric That Protects Your Team in Sri Lanka',
    excerpt:
      'How El Niño-linked heat and dry spells raise workplace heat stress in Sri Lanka — and how breathable, light-coloured uniforms and smarter fabric choices help protect outdoor and mixed-shift staff.',
    image: 'blog-el-nino-heat-uniforms',
    imageAlt: 'Outdoor staff in light breathable uniforms during hot El Niño weather in Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>When El Niño strengthens in the Pacific, Sri Lanka often feels it as hotter, drier stretches, stressed reservoirs, and longer days when outdoor and semi-outdoor staff struggle to cool down. Uniforms cannot stop the climate — but the <strong>wrong fabric makes heat stress worse</strong>, and the right one helps the body do what it is designed to do: lose heat through sweat evaporation.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>This guide explains what El Niño means for local workplaces, what occupational health agencies say about clothing and heat, and how to choose staff uniforms that reduce hard effects on security, industrial, hospitality outdoor, delivery and field teams.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What El Niño does to working conditions in Sri Lanka</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>El Niño is the warm phase of the El Niño–Southern Oscillation (ENSO). It does not create a single “hot day” — it shifts seasonal rainfall and temperature patterns. For Sri Lanka, recent agricultural and climate reporting linked the <strong>2023 El Niño strengthening (notably July–September)</strong> with drier-than-normal weather in the Yala season and severe pressure on irrigation water. USDA reporting noted that water capacity in many reservoirs dropped by around <strong>60%</strong> during that dry spell — a signal of how harsh the outdoor environment can become for anyone working in sun, dust and limited shade.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Longer-term climate profiles for Sri Lanka also point to rising ambient temperatures and more days with dangerous heat indices. Under higher-emissions pathways, analyses such as the Weathering Risk Sri Lanka climate impact profile project substantial increases in <strong>Heat Index days above 35°C</strong> and more <strong>tropical nights</strong> (minimum temperatures above about 26°C) that stop the body recovering overnight. When nights stay hot, the next shift starts already fatigued — and heavy uniforms compound that load.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>ENSO impacts on rainfall are complex (wetter or drier depending on season and whether an event is fast- or slow-decaying), but the workplace takeaway is stable: <strong>plan for hotter, more humid, or more radiant-heat exposure during El Niño-linked extremes</strong>, especially for outdoor posts.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">How heat actually harms staff — and why fabric matters</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The World Health Organization and World Meteorological Organization describe workplace heat stress as excess heat stored in the body from hot environments, hard physical work, and clothing that blocks cooling. During work in warm conditions, the main way humans lose heat is <strong>sweat evaporating from the skin</strong>. Heavy, multi-layer, or impermeable garments trap that moisture and raise core temperature faster.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>WHO/WMO and ILO messaging on occupational heat is blunt about scale: more than <strong>2.4 billion workers</strong> worldwide are exposed to excessive heat, with millions of heat-related occupational injuries each year. ILO heat-awareness materials list <strong>heavy or impermeable clothing</strong> alongside high temperature, high humidity, radiant heat and physical work as factors that raise the risk of serious heat illness.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Practical clothing guidance from ILO-linked heat materials is clear enough for any HR or procurement brief:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Prefer <strong>long, loose-fitting, lightweight, breathable</strong> clothing where the job allows</li><li>Use hats or neck covers for sun-exposed posts</li><li>Combine clothing with shade, water, rest breaks and acclimatisation — fabric alone is not enough</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Fabric choices that reduce El Niño heat load</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">1. Choose breathable blends over “thick looking professional”</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For most staff uniforms in Sri Lanka, a mid-weight <strong>poly-cotton</strong> (often 50/50 or 65/35) outperforms pure heavy cotton in humid heat: cotton softens the hand-feel; polyester helps the cloth dry faster between sweat cycles and holds shape after frequent washing. Pure cotton can feel cooler for a short time, then stays wet and heavy — exactly when El Niño afternoons peak.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>See our detailed guide: <a href="/best-fabric-staff-uniforms-sri-lanka-climate/">Best fabric for staff uniforms in Sri Lanka’s climate</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">2. Keep GSM honest for the role</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Outdoor security, gate, car park, delivery</strong> — lighter duty shirts/polos (~180–220 GSM), not blazer-weight cloth for all-day sun</li><li><strong>Industrial yards</strong> — durable enough for abrasion, but avoid unnecessary lining; use hi-vis as a vest over a breathable base layer when possible</li><li><strong>Hotel outdoor / bell / pool</strong> — light colours, open weaves, spare sets so staff are never stuck in a damp morning shirt</li><li><strong>Kitchen</strong> — radiant heat from equipment is different from El Niño sun; still avoid overly thick coats when a lighter certified option exists, and rotate aprons</li></ul>
<!-- /wp:list -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">3. Colour is a heat control, not only branding</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Light colours reflect more solar radiation; dark colours absorb it. For El Niño-season outdoor posts, navy and black look sharp in photos but raise radiant heat load. Many properties keep dark colours for indoor F&amp;B and shift outdoor teams to lighter brand-approved shades — or use a light shirt with a darker branded vest only when guests are present.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">4. Fit: loose enough to move air, tailored enough to look professional</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Skin-tight fashion cuts block airflow. Occupational guidance prefers loose-fitting workwear for heat. For guest-facing roles, that means a proper size run and sampling — not “one size down for a sharper look.” Use our <a href="/perfect-uniform-fit-for-your-team/">fit guide</a> before bulk orders.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">5. Two sets minimum in heat seasons</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>During hot-dry El Niño stretches, uniforms soak faster and laundry turnaround matters. One set forces staff to re-wear damp cloth — a comfort failure and a hygiene risk. Budget two full sets per outdoor worker before the season peaks.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Role-by-role quick picks</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>Security / gate</strong> — breathable duty shirt or tactical polo; optional light jacket only for night AC lobbies. See <a href="/security-uniforms-hotels-events-sri-lanka/">security uniforms for hotels &amp; events</a>.</li><li><strong>Industrial / logistics</strong> — work shirt + hi-vis vest rather than a single heavy sealed layer when rules allow. Browse <a href="/product-category/industrial-workwear/">industrial workwear</a>.</li><li><strong>Hospitality outdoor</strong> — lighter GSM shirts; keep structured vests for lobby only. See <a href="/hotel-uniforms-by-role-sri-lanka/">hotel uniforms by role</a>.</li><li><strong>Field sales / delivery</strong> — moisture-managing polos (e.g. mid-weight pique) with a spare in the vehicle.</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Uniforms are one control — not the whole heat plan</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>WHO, WMO and ILO guidance treats clothing as part of a wider heat-health system: drinking water, shaded rest, slower work rates in peak sun, training supervisors to spot heat illness, and acclimatising new or returning staff. A breathable uniform helps; a breathable uniform plus a 10-minute shade break and water helps far more.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Procurement checklist before the next hot season</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>List every role with &gt;2 hours outdoor or near radiant heat</li><li>Specify blend %, GSM and colour on the quote — not only “smart shirt”</li><li>Sample on a real afternoon shift, not only in the AC meeting room</li><li>Order two sets + 10% spare in common sizes</li><li>Train supervisors on heat symptoms the same week new uniforms arrive</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Need heat-season uniforms for your team? Browse the <a href="/shop/">catalogue</a>, request a <a href="/bulk-orders/">bulk quote</a>, or call <a href="tel:+94777713314">+94 77 771 3314</a> with headcount and outdoor vs indoor roles.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">References</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>USDA Foreign Agricultural Service. Grain and Feed Annual — Sri Lanka (2024): 2023 El Niño strengthening (July–September), dry Yala conditions, reservoir water capacity drops of around 60%. <a href="https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_New+Delhi_Sri+Lanka_CE2024-0004.pdf" target="_blank" rel="noopener">USDA FAS PDF</a></li><li>Weathering Risk. Sri Lanka Climate Impact Profile — projected increases in Heat Index days above 35°C and tropical nights above ~26°C under warming scenarios. <a href="https://weatheringrisk.org/sites/default/files/document/Sri_Lanka_Climate_Impact_Profile.pdf" target="_blank" rel="noopener">PDF</a></li><li>WHO &amp; WMO. Climate change and workplace heat stress / joint guidance on protecting workers from increasing heat stress (sweat evaporation as primary cooling; impermeable clothing as a risk factor). <a href="https://www.who.int/news/item/22-08-2025-who-wmo-issue-new-report-and-guidance-to-protect-workers-from-increasing-heat-stress" target="_blank" rel="noopener">WHO news summary</a></li><li>International Labour Organization. Heat awareness materials — heavy/impermeable clothing as a risk factor; recommend long, loose-fitting, lightweight, breathable clothing. <a href="https://www.ilo.org/sites/default/files/2025-04/ILO%20Heat%20awareness%20raising%20material%20v.Eng_.pdf" target="_blank" rel="noopener">ILO PDF</a></li><li>ILO estimates cited in WHO/WMO communications: &gt;2.4 billion workers exposed to excessive heat globally.</li><li>Frontiers in Climate / MDPI Water studies on ENSO and Sri Lanka rainfall — ENSO impacts are season- and event-type dependent (plan for extremes, not a single rainfall outcome).</li></ul>
<!-- /wp:list -->`,
  },
];


async function ensureCategory(name) {
  const existing = await wpFetch(`/wp/v2/categories?search=${encodeURIComponent(name)}`);
  const found = existing.find((c) => c.name === name);
  if (found) return found.id;
  const created = await wpFetch('/wp/v2/categories', { method: 'POST', body: { name } });
  console.log(`  + Created category "${name}" (id ${created.id})`);
  return created.id;
}

async function findPostBySlug(slug) {
  const posts = await wpFetch(`/wp/v2/posts?slug=${encodeURIComponent(slug)}&status=any`);
  return posts[0] || null;
}

async function main() {
  console.log('Ensuring post category...');
  const categoryId = await ensureCategory('Uniform Guide');

  const uploadCache = new Map();
  const results = [];

  for (const post of POSTS) {
    const existing = await findPostBySlug(post.slug);
    if (existing) {
      console.log(`  = Skipping "${post.title}" (already exists, id ${existing.id})`);
      results.push({ id: existing.id, title: post.title, slug: post.slug, status: 'skipped', link: existing.link });
      continue;
    }

    const imagePath = imagePaths(post.image).webp;
    let mediaId;
    if (!uploadCache.has(post.image)) {
      console.log(`  Uploading featured image ${post.image}...`);
      const media = await uploadMedia({
        file: imagePath,
        title: post.title,
        alt: post.imageAlt,
      });
      uploadCache.set(post.image, media.id);
      mediaId = media.id;
    } else {
      mediaId = uploadCache.get(post.image);
    }

    console.log(`  Creating "${post.title}"...`);
    const created = await wpFetch('/wp/v2/posts', {
      method: 'POST',
      body: {
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt,
        status: 'publish',
        categories: [categoryId],
        featured_media: mediaId,
      },
    });

    results.push({
      id: created.id,
      title: post.title,
      slug: post.slug,
      status: 'created',
      link: created.link,
    });
    console.log(`  + Created post id ${created.id}`);
  }

  console.log('\n=== Keyword blog posts ===');
  for (const r of results) {
    console.log(`  ${r.status}\t${r.id}\t${r.slug}\t${r.link || ''}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
