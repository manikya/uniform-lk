#!/usr/bin/env node
/**
 * Audit historical uniform.lk URLs (Wayback) against the live WooCommerce site.
 *
 * Outputs:
 *   data/legacy-url-audit.csv       — all legacy URLs with status + suggested redirect
 *   data/legacy-url-no-match.csv    — legacy URLs with no suitable live target
 *   data/legacy-redirects.tsv         — old_path → new_url for Redirection plugin import
 *   data/internal-broken-links.csv  — broken internal links found on live pages (optional)
 *
 * Usage:
 *   node scripts/audit-legacy-urls.mjs
 *   node scripts/audit-legacy-urls.mjs --skip-internal
 *   node scripts/audit-legacy-urls.mjs --limit=100
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'data');
const SITE = 'https://uniform.lk';
const WAYBACK_CDX = 'https://web.archive.org/cdx/search/cdx';

const args = parseArgs();
const LIMIT = args.limit ? Number(args.limit) : 0;
const SKIP_INTERNAL = Boolean(args['skip-internal']);

/** Shopify /collection handle → live product-category path (no domain). */
const COLLECTION_MAP = {
	frontpage: '/shop/',
	healthcare: '/product-category/healthcare-uniforms/',
	'hospitality-uniforms': '/product-category/hotel-hospitality-uniforms/',
	'industrial-uniforms': '/product-category/industrial-workwear/',
	'promotional-t-shirts': '/product-category/t-shirts-polos/',
	'spa-salon-uniforms': '/product-category/spa-salon-uniforms/',
	corporate: '/product-category/corporate-uniforms/',
	security: '/product-category/security-uniforms/',
	school: '/product-category/school-uniforms/',
};

/** Old Shopify /pages/* and legacy paths → live path. */
const PAGE_MAP = {
	'/pages/about-us': '/about/',
	'/pages/aboutus.html': '/about/',
	'/pages/contact': '/contact/',
	'/pages/corporate': '/product-category/corporate-uniforms/',
	'/pages/hotel': '/product-category/hotel-hospitality-uniforms/',
	'/pages/hospital': '/product-category/healthcare-uniforms/',
	'/pages/industrial': '/product-category/industrial-workwear/',
	'/pages/security': '/product-category/security-uniforms/',
	'/pages/spa-salon': '/product-category/spa-salon-uniforms/',
	'/pages/t-shirts': '/product-category/t-shirts-polos/',
	'/pages/tee': '/product-category/t-shirts-polos/',
	'/pages/profession': '/shop/',
	'/pages/apron.html': '/product-category/hotel-hospitality-uniforms/chef-aprons/',
	'/pages/index.html': '/',
};

/** Legacy paths with no equivalent product/category on the current catalog. */
const UNMAPPABLE_PATH_PREFIXES = [
	'/pages/badges.html',
	'/pages/belts.html',
	'/pages/boots.html',
	'/pages/lanyards.html',
	'/pages/ties.html',
	'/pages/raincoat.html',
	'/pages/vipkit.html',
	'/pages/wistle.html',
	'/pages/jso&lsokit.html',
	'/pages/antimaca.html',
	'/pages/cleaning.html',
	'/pages/gallery%20images/',
	'/pages/scripts/',
	'/pages/full-width.html',
	'/pages/style-demo.html',
];

/** Keyword groups in old product slug → preferred category fallback. */
const PRODUCT_KEYWORDS = [
	{ re: /chef|apron|bistro|bandana|waiter|housekeeping|hotel|bell-boy|kurti/i, path: '/product-category/hotel-hospitality-uniforms/' },
	{ re: /scrub|lab-coat|nurse|medical|patient|ot-gown/i, path: '/product-category/healthcare-uniforms/' },
	{ re: /spa|salon|beauty|tunic|smock/i, path: '/product-category/spa-salon-uniforms/' },
	{ re: /coverall|hi-vis|workwear|industrial|safety-vest/i, path: '/product-category/industrial-workwear/' },
	{ re: /security|guard/i, path: '/product-category/security-uniforms/' },
	{ re: /school/i, path: '/product-category/school-uniforms/' },
	{ re: /polo|t-shirt|tshirt|crew/i, path: '/product-category/t-shirts-polos/' },
	{ re: /blazer|corporate|oxford|blouse|trouser|vest|dress|shirt/i, path: '/product-category/corporate-uniforms/' },
];

function csvEscape(value) {
	const s = String(value ?? '');
	if (/[",\n]/.test(s)) {
		return `"${s.replace(/"/g, '""')}"`;
	}
	return s;
}

function toCsv(rows, headers) {
	const lines = [headers.join(',')];
	for (const row of rows) {
		lines.push(headers.map((h) => csvEscape(row[h])).join(','));
	}
	return `${lines.join('\n')}\n`;
}

function normalizeUrl(input) {
	try {
		const u = new URL(input);
		u.hash = '';
		u.search = '';
		u.hostname = 'uniform.lk';
		u.protocol = 'https:';
		let path = u.pathname.replace(/\/+$/, '') || '/';
		return `https://uniform.lk${path}${u.pathname.endsWith('/') && path !== '/' ? '/' : path === '/' ? '/' : ''}`.replace(
			/([^/])$/,
			'$1'
		);
	} catch {
		return '';
	}
}

function pathOnly(url) {
	try {
		return new URL(url).pathname;
	} catch {
		return url;
	}
}

function slugTokens(slug) {
	return slug
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.split(/\s+/)
		.filter((t) => t.length > 2 && !['for', 'with', 'and', 'the', 'men', 'women', 'unisex'].includes(t));
}

function scoreSlugMatch(oldSlug, candidateSlug) {
	const oldTokens = slugTokens(oldSlug);
	const candTokens = new Set(slugTokens(candidateSlug));
	if (!oldTokens.length) {
		return 0;
	}
	let hits = 0;
	for (const t of oldTokens) {
		if (candTokens.has(t)) {
			hits += 2;
		} else if ([...candTokens].some((c) => c.includes(t) || t.includes(c))) {
			hits += 1;
		}
	}
	return hits / oldTokens.length;
}

async function fetchText(url) {
	const res = await fetch(url, {
		headers: { 'User-Agent': 'uniform-lk-legacy-audit/1.0' },
		signal: AbortSignal.timeout(60_000),
	});
	if (!res.ok) {
		throw new Error(`HTTP ${res.status} for ${url}`);
	}
	return res.text();
}

async function fetchWaybackUrls() {
	const patterns = [
		'uniform.lk/collections/*',
		'uniform.lk/products/*',
		'uniform.lk/blogs/*',
		'uniform.lk/pages/*',
	];

	const all = new Set();

	for (const pattern of patterns) {
		const q = new URL(WAYBACK_CDX);
		q.searchParams.set('url', pattern);
		q.searchParams.set('output', 'json');
		q.searchParams.set('fl', 'original');
		q.searchParams.set('collapse', 'urlkey');
		q.searchParams.set('filter', 'statuscode:200');
		q.searchParams.set('limit', '10000');

		const raw = await fetchText(q.toString());
		const rows = JSON.parse(raw);
		for (const row of rows.slice(1)) {
			const url = normalizeLegacyUrl(row[0]);
			if (url) {
				all.add(url);
			}
		}
	}

	return [...all].sort();
}

function normalizeLegacyUrl(input) {
	try {
		const u = new URL(input);
		if (!u.hostname.replace(/^www\./, '').includes('uniform.lk')) {
			return '';
		}
		u.protocol = 'https:';
		u.hostname = 'uniform.lk';
		u.search = '';
		u.hash = '';
		// Drop feed URLs and obvious junk.
		if (/\/feed\/?$/.test(u.pathname) || u.pathname.includes('cdn-cgi')) {
			return '';
		}
		if (u.pathname.startsWith('/author/') || u.pathname.startsWith('/wp-admin')) {
			return '';
		}
		return u.toString().replace(/\/+$/, '') + (u.pathname.endsWith('/') ? '/' : '');
	} catch {
		return '';
	}
}

async function fetchSitemapUrls() {
	const index = await fetchText(`${SITE}/wp-sitemap.xml`);
	const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
	const urls = new Set();

	for (const sm of locs) {
		if (!sm.includes('uniform.lk')) {
			continue;
		}
		const xml = await fetchText(sm);
		for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
			urls.add(m[1]);
		}
	}

	return [...urls];
}

function buildProductIndex(sitemapUrls) {
	return sitemapUrls
		.filter((u) => u.includes('/product/'))
		.map((u) => ({
			url: u,
			slug: pathOnly(u).replace(/^\/product\//, '').replace(/\/$/, ''),
		}));
}

function buildCategoryIndex(sitemapUrls) {
	return sitemapUrls
		.filter((u) => u.includes('/product-category/'))
		.map((u) => ({
			url: u,
			path: pathOnly(u),
		}));
}

function isUnmappablePath(path) {
	const decoded = decodeURIComponent(path);
	return UNMAPPABLE_PATH_PREFIXES.some((prefix) => decoded.startsWith(prefix) || path.startsWith(prefix));
}

function suggestRedirect(oldUrl, products, categories) {
	const path = pathOnly(oldUrl).replace(/\/$/, '') || '/';
	const decodedPath = decodeURIComponent(path);

	if (isUnmappablePath(path)) {
		return { target: '', match: 'unmappable', confidence: 'none', reason: 'No equivalent category/product on current site' };
	}

	if (PAGE_MAP[path] || PAGE_MAP[decodedPath]) {
		return {
			target: `${SITE}${PAGE_MAP[path] || PAGE_MAP[decodedPath]}`,
			match: 'page-map',
			confidence: 'high',
		};
	}

	if (path === '/' || path === '/shop') {
		return { target: `${SITE}/shop/`, match: 'exact', confidence: 'high' };
	}

	const collection = path.match(/^\/collections\/([^/]+)$/);
	if (collection) {
		const handle = collection[1];
		if (COLLECTION_MAP[handle]) {
			return { target: `${SITE}${COLLECTION_MAP[handle]}`, match: 'collection-map', confidence: 'high' };
		}
		return { target: `${SITE}/shop/`, match: 'collection-fallback', confidence: 'low' };
	}

	if (path === '/blogs/news' || path.startsWith('/blogs/')) {
		return { target: `${SITE}/blog/`, match: 'blog-fallback', confidence: 'medium' };
	}

	const product = path.match(/^\/products\/([^/]+)$/);
	if (product) {
		const oldSlug = product[1];
		let best = { url: '', score: 0 };
		for (const p of products) {
			const score = scoreSlugMatch(oldSlug, p.slug);
			if (score > best.score) {
				best = { url: p.url, score };
			}
		}
		if (best.score >= 0.35) {
			return { target: best.url, match: 'product-fuzzy', confidence: best.score >= 0.55 ? 'medium' : 'low' };
		}
		for (const rule of PRODUCT_KEYWORDS) {
			if (rule.re.test(oldSlug)) {
				return { target: `${SITE}${rule.path}`, match: 'product-category-keyword', confidence: 'low' };
			}
		}
		return { target: '', match: 'none', confidence: 'none' };
	}

	// Old WordPress pages — if same path exists on live site, use it.
	const livePath = `${SITE}${path}/`.replace(/\/\/+/g, '/').replace('https:/', 'https://');
	const liveNormalized = livePath.endsWith('/') ? livePath : `${livePath}/`;
	if (categories.some((c) => c.url === liveNormalized) || products.some((p) => p.url === liveNormalized)) {
		return { target: liveNormalized, match: 'path-exists', confidence: 'high' };
	}

	return { target: '', match: 'none', confidence: 'none' };
}

async function checkUrl(url) {
	try {
		const res = await fetch(url, {
			method: 'HEAD',
			redirect: 'manual',
			headers: { 'User-Agent': 'uniform-lk-legacy-audit/1.0' },
			signal: AbortSignal.timeout(20_000),
		});
		const location = res.headers.get('location') || '';
		return { status: res.status, location };
	} catch (err) {
		return { status: 0, location: '', error: String(err.message || err) };
	}
}

async function crawlInternalBroken(pageUrls) {
	const broken = [];
	const checked = new Set();
	const origin = new URL(SITE).origin;

	for (const pageUrl of pageUrls) {
		let html = '';
		try {
			const res = await fetch(pageUrl, {
				headers: { 'User-Agent': 'uniform-lk-legacy-audit/1.0' },
				signal: AbortSignal.timeout(30_000),
			});
			if (!res.ok) {
				broken.push({ source: pageUrl, link: pageUrl, status: res.status, type: 'page' });
				continue;
			}
			html = await res.text();
		} catch {
			continue;
		}

		const links = new Set();
		for (const m of html.matchAll(/href=["']([^"'#]+)/gi)) {
			let href = m[1].trim();
			if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
				continue;
			}
			try {
				const abs = new URL(href, pageUrl);
				if (abs.origin !== origin) {
					continue;
				}
				abs.hash = '';
				links.add(abs.toString());
			} catch {
				/* ignore */
			}
		}

		for (const link of links) {
			if (checked.has(link)) {
				continue;
			}
			checked.add(link);
			const { status } = await checkUrl(link);
			if (status === 404 || status === 410 || status === 0) {
				broken.push({ source: pageUrl, link, status, type: 'internal' });
			}
		}
	}

	return broken;
}

async function main() {
	await mkdir(DATA, { recursive: true });

	console.log('==> Fetching live sitemap…');
	const sitemapUrls = await fetchSitemapUrls();
	const products = buildProductIndex(sitemapUrls);
	const categories = buildCategoryIndex(sitemapUrls);
	console.log(`    ${products.length} products, ${categories.length} categories`);

	console.log('==> Fetching Wayback legacy URLs…');
	let legacyUrls = await fetchWaybackUrls();
	if (LIMIT > 0) {
		legacyUrls = legacyUrls.slice(0, LIMIT);
	}
	console.log(`    ${legacyUrls.length} unique legacy URLs`);

	console.log('==> Auditing legacy URLs…');
	const auditRows = [];
	const noMatchRows = [];
	const redirectRows = [];

	for (const oldUrl of legacyUrls) {
		const live = await checkUrl(oldUrl);
		const suggestion = suggestRedirect(oldUrl, products, categories);
		const row = {
			old_url: oldUrl,
			old_path: pathOnly(oldUrl),
			live_status: live.status,
			live_redirect: live.location,
			match_type: suggestion.match,
			confidence: suggestion.confidence,
			suggested_url: suggestion.target,
			notes: suggestion.reason || '',
		};
		auditRows.push(row);

		const alreadyResolved =
			(live.status === 301 || live.status === 302) &&
			live.location &&
			!live.location.includes('/collections/') &&
			!live.location.includes('/products/');

		const needsRedirect =
			(live.status === 404 || live.status === 410 || live.status === 0) &&
			suggestion.target &&
			suggestion.confidence !== 'none';

		if (suggestion.match === 'unmappable' || (!suggestion.target && !alreadyResolved)) {
			noMatchRows.push(row);
		}

		if (needsRedirect) {
			redirectRows.push({
				source: pathOnly(oldUrl),
				target: suggestion.target,
				match_type: suggestion.match,
				confidence: suggestion.confidence,
			});
		}
	}

	// Deduplicate redirects by source path.
	const redirectMap = new Map();
	for (const r of redirectRows) {
		redirectMap.set(r.source, r);
	}
	const uniqueRedirects = [...redirectMap.values()].sort((a, b) => a.source.localeCompare(b.source));

	const auditPath = join(DATA, 'legacy-url-audit.csv');
	const noMatchPath = join(DATA, 'legacy-url-no-match.csv');
	const redirectPath = join(DATA, 'legacy-redirects.tsv');
	const headers = ['old_url', 'old_path', 'live_status', 'live_redirect', 'match_type', 'confidence', 'suggested_url', 'notes'];

	await writeFile(auditPath, toCsv(auditRows, headers));
	await writeFile(noMatchPath, toCsv(noMatchRows, headers));
	await writeFile(
		redirectPath,
		['source\ttarget\tmatch_type\tconfidence', ...uniqueRedirects.map((r) => `${r.source}\t${r.target}\t${r.match_type}\t${r.confidence}`)].join(
			'\n'
		) + '\n'
	);

	console.log(`==> Wrote ${auditPath}`);
	console.log(`==> Wrote ${noMatchPath} (${noMatchRows.length} without suitable match)`);
	console.log(`==> Wrote ${redirectPath} (${uniqueRedirects.length} suggested redirects)`);

	const summaryPath = join(DATA, 'legacy-url-audit-summary.md');
	const unmappable = noMatchRows.filter((r) => r.match_type === 'unmappable');
	const unmatched = noMatchRows.filter((r) => r.match_type !== 'unmappable');
	const summary = `# Legacy URL audit — uniform.lk

Generated: ${new Date().toISOString()}

| Metric | Count |
|--------|------:|
| Legacy URLs checked | ${auditRows.length} |
| Suggested redirects | ${uniqueRedirects.length} |
| No suitable match | ${noMatchRows.length} |
| Unmappable (not sold on current site) | ${unmappable.length} |

## Files

- \`data/legacy-url-audit.csv\` — full audit
- \`data/legacy-url-no-match.csv\` — URLs needing manual decision
- \`data/legacy-redirects.tsv\` — import into Redirection plugin (source → target)

## Unmappable legacy URLs (no equivalent on current catalog)

${unmappable.map((r) => `- \`${r.old_path}\` — ${r.notes || 'retired product/accessory'}`).join('\n') || '_None_'}

## Other URLs without auto-match

${unmatched.map((r) => `- \`${r.old_path}\` (HTTP ${r.live_status})`).join('\n') || '_None_'}
`;
	await writeFile(summaryPath, summary);
	console.log(`==> Wrote ${summaryPath}`);

	if (!SKIP_INTERNAL) {
		console.log('==> Crawling live pages for broken internal links…');
		const priorityPages = sitemapUrls.filter((u) => /\/(shop|product|product-category|blog)/.test(u)).slice(0, 25);
		const broken = await crawlInternalBroken(priorityPages);
		const brokenPath = join(DATA, 'internal-broken-links.csv');
		await writeFile(
			brokenPath,
			toCsv(broken, ['source', 'link', 'status', 'type'])
		);
		console.log(`==> Wrote ${brokenPath} (${broken.length} broken internal links)`);
	}

	console.log('==> Done');
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
