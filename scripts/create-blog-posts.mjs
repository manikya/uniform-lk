/**
 * Creates SEO blog posts for Uniform.lk with featured images and category.
 *
 * Usage: node scripts/create-blog-posts.mjs
 */
import path from 'node:path';
import { wpFetch, requireEnv } from './lib.mjs';
import { uploadMedia } from './upload-media.mjs';

requireEnv('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD');

const IMAGES_DIR = path.resolve('wp-content/themes/uniform-lk/assets/generated/images');

const POSTS = [
  {
    slug: 'tax-benefits-branded-uniforms-sri-lanka',
    title: 'The Hidden ROI: Tax Benefits of Providing Branded Uniforms in Sri Lanka',
    excerpt: 'How branded uniforms can reduce your tax bill in Sri Lanka — from 100% deductible business expenses to avoiding taxable clothing allowances for staff.',
    image: 'category-corporate.webp',
    imageAlt: 'Corporate team in branded uniforms, Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>When HR managers budget for uniforms, they usually think about cost per garment. What gets overlooked is the tax side — and in Sri Lanka, the difference between providing uniforms and paying a cash clothing allowance can be significant for both the company and the employee.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Uniforms as a deductible business expense</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Under Inland Revenue Department guidelines, clothing provided to employees specifically for work — where the garment is not suitable for everyday private wear — is generally treated as a business expense. For a company, that means the full cost of purchasing, embroidering and maintaining branded uniforms can typically be claimed as a 100% deductible expense in the year it is incurred.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>This applies whether you are outfitting hotel front-desk staff, security guards, factory workers or corporate office teams. The key condition is that the uniform is clearly identifiable as work attire — branded with your company logo, in company colours, or in a style that would not normally be worn outside the workplace.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Provided uniforms vs cash clothing allowances</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Some employers offer a monthly clothing allowance instead of supplying uniforms directly. That allowance is typically treated as a taxable benefit under APIT (Advance Personal Income Tax) and PAYE rules. The employee pays tax on it; the employer handles withholding. Over a year, a Rs 3,000 monthly allowance adds Rs 36,000 to an employee's taxable income — and the company still bears the administrative cost of processing it.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>By contrast, when the company provides the uniform directly, the employee receives a tangible benefit without an additional tax liability on their payslip. The company deducts the full cost. For a team of 50 staff, switching from a cash allowance to company-provided uniforms can simplify payroll and reduce the total tax burden across the organisation.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">PPE and safety gear write-offs</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Industrial and safety-related workwear — hi-vis vests, coveralls, protective footwear supplied by the employer — falls under a similar treatment. These items are required for the employee to perform their duties safely, and the cost is a legitimate operating expense. For factories, construction sites and logistics operations in Sri Lanka, this is worth documenting properly in your accounts.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Keep purchase invoices, delivery notes and any customization records. If the Inland Revenue Department queries your expenses, clear documentation linking each purchase to a business purpose is what protects the deduction.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">The marketing ROI of uniformed staff</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Tax deductibility is only part of the picture. Uniformed employees are walking brand ambassadors — in hotel lobbies, bank branches, hospital corridors and retail floors across Colombo and beyond. Every customer interaction happens with your logo visible. That is marketing spend you would otherwise allocate to advertising, and it works for as long as the uniform is worn.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Research consistently shows that customers trust uniformed staff more than casually dressed employees in service settings. For Sri Lankan hospitality and healthcare businesses, where personal service is a competitive advantage, this trust translates directly into customer retention and referral.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Practical steps for finance and HR teams</h2>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Work with your accountant to classify uniform purchases correctly in your chart of accounts</li><li>Issue uniforms through a purchase order rather than reimbursing staff — this keeps the expense on the company side</li><li>For bulk orders, retain the supplier invoice and any customization specification as supporting documents</li><li>Review whether existing clothing allowances could be replaced with direct uniform provision at a lower net cost</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Disclaimer</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Tax treatment depends on your company's specific circumstances, industry and how garments are provided to staff. This article is for general information only and does not constitute tax advice. Consult a qualified tax advisor or your company auditor before making decisions about uniform provision, allowances or expense classification.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'corporate-uniform-fabrics-gsm-blends-sri-lanka',
    title: 'Corporate Uniform Fabrics: GSM, Blends and Climate Control in Sri Lanka',
    excerpt: 'A practical guide to GSM weights, fabric blends and wash care for corporate uniforms — tailored to Sri Lanka\'s tropical climate and air-conditioned offices.',
    image: 'category-corporate.webp',
    imageAlt: 'Corporate uniform fabric guide for Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>Choosing the right fabric for corporate uniforms is not just about how a shirt looks on day one. In Sri Lanka, it determines whether your team stays comfortable through a Kandy afternoon or a back-to-back meeting schedule in a Colombo high-rise. Understanding GSM, fibre blends and wash care will save you from uniforms that look sharp in the sample but fail after ten laundry cycles.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">What GSM means and why it matters</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>GSM stands for grams per square metre — a measure of fabric weight. Higher GSM means a denser, heavier cloth. Lower GSM means lighter and more breathable. For corporate uniforms in Sri Lanka, the right GSM depends on the garment and the working environment.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li><strong>150–180 GSM</strong> — ideal for dress shirts and lightweight blouses. Breathable enough for tropical offices with air conditioning, structured enough to hold a collar and accept embroidery cleanly.</li><li><strong>200–240 GSM</strong> — the sweet spot for polos and trousers. Polos at this weight keep their shape after repeated washing; trousers resist creasing during long commutes.</li><li><strong>250+ GSM</strong> — reserved for blazers, overalls and outer layers. Heavy enough for durability on factory floors or for a structured corporate jacket, but too warm for all-day wear in unshaded outdoor posts.</li></ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Common fabric blends explained</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Cotton twill</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>A staple for corporate shirts and trousers. The diagonal weave gives durability and a subtle texture that reads as professional. Pure cotton twill breathes well but creases easily — fine for office teams with access to pressing, less ideal for field staff.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Pique knit</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The standard for polo shirts. The textured knit allows air circulation and hides minor wrinkles. At 200–220 GSM, a good pique polo is the workhorse of corporate casual uniforms — banks, tech companies and retail teams across Sri Lanka rely on it daily.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Poly-viscose blends</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Typically a 65/35 or 55/45 polyester-viscose mix. The polyester adds wrinkle resistance and colour fastness; the viscose adds softness and drape. These blends are popular for trousers and suiting separates because they hold a crease through a full working day without feeling stiff.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Linen blends</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p> Pure linen is breathable but creases within minutes in Sri Lankan humidity. A linen-cotton or linen-viscose blend (usually 30% linen or less) gives you the cooling benefit without the crumpled look by lunchtime. Suitable for hospitality front-of-house and outdoor event staff.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Sri Lanka's climate: outdoor heat vs air-conditioned offices</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Most corporate teams in Sri Lanka split their day between air-conditioned offices and unshaded outdoor transit — tuk-tuk to the office, walk from the car park, a client visit across town. The uniform needs to work in both settings.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>For predominantly indoor teams (banks, call centres, corporate HQ), a 160–180 GSM cotton or cotton-blend shirt is usually sufficient. The AC handles cooling; your priority is a crisp appearance and colour consistency across 200 identical shirts.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>For mixed indoor-outdoor roles (hotel staff, security, field sales), step up to moisture-wicking blends or lighter GSM fabrics. A 180 GSM cotton-poly shirt wicks perspiration faster than pure cotton and dries more quickly between assignments.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Wash care and longevity</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Uniforms are laundered far more often than personal clothing — sometimes daily. Fabric choice directly affects how long they last.</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Machine wash at 40°C for most cotton and poly-cotton blends; 30°C for dark colours to prevent fading</li><li>Avoid fabric softener on moisture-wicking blends — it coats the fibres and reduces performance</li><li>Tumble dry on low or line dry; high heat breaks down elastic and shrinks cotton</li><li>Press shirts inside-out to protect embroidery and logo printing</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>At Uniform.lk, we specify fabric weight and composition on every product page so procurement teams can match the material to the role. Request a sample before your bulk order — feeling the fabric and washing it once tells you more than any specification sheet.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'perfect-uniform-fit-for-your-team',
    title: 'How to Get the Perfect Uniform Fit for Your Whole Team',
    excerpt: 'Measuring tips, international sizing standards and sampling advice to get the right uniform fit for every member of your Sri Lankan team.',
    image: 'bulk-order-banner.webp',
    imageAlt: 'Team uniform fitting and bulk order sampling',
    content: `<!-- wp:paragraph -->
<p>A uniform programme fails quietly when the fit is wrong. The shirt that pulls at the shoulders. The trouser waist that sits too low. Staff stop wearing the uniform properly, appearance standards slip, and HR ends up managing complaints instead of running the programme. Getting the fit right from the start — especially for bulk orders — is one of the highest-return investments you can make.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Start with measurements, not guesses</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The most common mistake in team uniform orders is assuming that casual clothing size equals uniform size. It does not. A staff member who wears a Medium t-shirt may need a Large dress shirt because uniform patterns are cut differently — closer to the body for a professional silhouette, with room allocated to the chest and shoulders rather than the waist.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>For every team member, record two measurements: chest (fullest part, tape level under the arms) and waist (natural waistline). For trousers, add inseam if your supplier offers multiple lengths. Use a soft measuring tape and measure over the undergarments staff will wear on duty.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">International sizing standards</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Uniform.lk uses international sizing from XS through 5XL, aligned with standard chest and waist charts used by corporate uniform suppliers worldwide. This matters for two reasons: it makes reordering predictable, and it means staff who have worn international brands already have a reference point.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>When building your size run for a bulk order, tally the measurements and map each person to a size using the chart — not the other way around. If someone's chest measurement falls between two sizes, choose the larger one. A slightly loose uniform can be adjusted; a tight one will not be worn.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Sampling before bulk production</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>For orders of 20 pieces or more, we recommend sampling at least three sizes: your most common size, one size up and one size down. Have staff in each size category try the sample during a normal workday — not just a quick fitting in the HR office.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Check these things during the sample wear test:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><li>Can the staff member raise their arms without the shirt pulling at the shoulder?</li><li>Does the collar sit comfortably when the top button is fastened?</li><li>For trousers, does the waistband sit at the natural waist without a belt cinched tight?</li><li>After sitting for 30 minutes, are there pressure points or restriction?</li><li>Does the fabric feel comfortable after two hours in your workplace temperature?</li></ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Uniform.lk offers free sampling for corporate accounts. Use it. The cost of a sample is negligible compared to exchanging 50 incorrectly sized shirts after delivery.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Common sizing mistakes to avoid</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Ordering one size for "similar" body types</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Two staff members may look similar but measure differently. Always use individual measurements for the size run, even if it feels tedious for a team of 100.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Ignoring gender-specific cuts</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Unisex sizing exists but is not always the best fit. Women's blouses and men's shirts are cut differently through the chest, waist and hip. Specify the correct garment type for each team member.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Skipping the size mix review</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Before confirming a bulk order, review the size distribution. If 60% of your team is Medium but you have only ordered 30% Medium, you will run out of the most common size within weeks. We help corporate accounts model the size mix from measurement data.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Not planning for new hires</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Include 5–10% extra stock in your most common sizes to cover new starters between reorder cycles. Store them labelled by size so HR can issue them on day one.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Getting help</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If you are ordering for a team of 20 or more, contact us on <a href="tel:+94777713314">+94 77 771 3314</a> or <a href="mailto:info@uniform.lk">info@uniform.lk</a>. We will walk you through the measurement process, recommend the size mix and arrange samples before production begins.</p>
<!-- /wp:paragraph -->`,
  },
  {
    slug: 'quality-uniforms-strengthen-your-brand',
    title: '5 Ways Quality Uniforms Strengthen Your Brand',
    excerpt: 'From first impressions to employee retention — five practical ways professional uniforms build brand trust for Sri Lankan businesses.',
    image: 'category-hotel.webp',
    imageAlt: 'Professional hotel staff in quality uniforms, Sri Lanka',
    content: `<!-- wp:paragraph -->
<p>A uniform is not a cost centre. It is one of the most visible brand investments a company makes — seen by every customer, every day, in every location. For Sri Lankan businesses competing on service quality, the difference between a sharp, well-fitted uniform and a generic polo bought in bulk from the nearest textile shop is the difference between looking established and looking improvised.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">1. First impressions start at the door</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Customers form an opinion within seconds of entering your premises. In a hotel lobby, hospital reception or bank branch, the first human interaction sets the tone. A well-designed uniform — properly fitted, clean, with a visible logo — signals that the organisation pays attention to detail. That signal extends to how customers expect their transaction or stay to be handled.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Poorly fitted or faded uniforms have the opposite effect. They suggest cost-cutting and low standards before a single word is exchanged. For premium hospitality and corporate services in Colombo, this first impression is non-negotiable.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">2. Your team becomes walking brand ambassadors</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Every employee in uniform carries your logo into the world — on the commute, at lunch, during client visits. That is free, repeated brand exposure that no billboard or social media ad can replicate with the same authenticity. A security guard in a crisp GuardPro shirt at a commercial building entrance is a brand touchpoint. A spa therapist in a Serene tunic is a brand touchpoint.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>The quality of the uniform determines whether that exposure helps or hurts. A logo that peels after three washes, or a colour that fades to grey, actively damages the brand every time it is seen.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">3. Team cohesion and professional identity</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Uniforms create a shared identity. When every member of the front-desk team wears the same well-made vest set, it communicates unity and professionalism — both to customers and to the team itself. Staff who feel they look professional tend to behave professionally.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>This is particularly important for growing companies. As teams expand across multiple branches in Kandy, Galle and Colombo, uniforms maintain a consistent visual standard without requiring daily oversight from head office.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">4. Customer trust in service industries</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>In healthcare, hospitality and security, customers need to identify who works there instantly. A uniform removes ambiguity — patients know who is staff, guests know who to ask for help, visitors know who is authorised. This identification builds trust, especially in settings where personal safety or confidentiality matters.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Studies in service environments consistently show higher customer satisfaction scores when staff are uniformly dressed versus casually dressed. The uniform is a visual shorthand for "this person represents the organisation and is accountable to it."</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">5. Employee retention and pride</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Staff notice when an employer invests in quality. A breathable, well-fitted uniform that survives daily washing without falling apart sends a message: this company cares about the people who represent it. That message contributes to retention, especially in industries with high turnover like hospitality and retail.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p Conversely, staff who are embarrassed by their uniform — too tight, poor fabric, a logo that cracks — are less likely to wear it properly and more likely to look for another employer. The cost of replacing a front-desk agent far exceeds the cost difference between a quality uniform and a cheap one.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Investing wisely</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Quality uniforms do not have to mean the highest price tag. They mean choosing the right fabric for the role, confirming fit through sampling, and working with a supplier who maintains consistency across reorders. Uniform.lk manufactures in Sri Lanka with strict quality checks and offers bulk pricing that makes professional uniforms accessible for teams of every size.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Ready to strengthen your brand? Browse our range or contact us on <a href="tel:+94777713314">+94 77 771 3314</a> for a bulk quote.</p>
<!-- /wp:paragraph -->`,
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
      results.push({ id: existing.id, title: post.title, slug: post.slug, status: 'skipped' });
      continue;
    }

    const imagePath = path.join(IMAGES_DIR, post.image);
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

    results.push({ id: created.id, title: post.title, slug: post.slug, status: 'created' });
    console.log(`  + Created post id ${created.id}`);
  }

  console.log('\n=== Blog posts ===');
  for (const r of results) {
    console.log(`  ${r.id}\t${r.title}\t${r.slug}\t[${r.status}]`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
