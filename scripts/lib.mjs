/**
 * Shared helpers: env loading, CLI arg parsing, WordPress + WooCommerce REST clients.
 * Secrets are read from .env and never printed.
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function requireEnv(...names) {
  const values = {};
  const missing = [];
  for (const name of names) {
    const value = process.env[name];
    if (!value) missing.push(name);
    values[name] = value;
  }
  if (missing.length) {
    console.error(`Missing required env vars in .env: ${missing.join(', ')}`);
    process.exit(1);
  }
  return values;
}

/** Parse --key=value and --key value CLI args into an object. */
export function parseArgs(argv = process.argv.slice(2)) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const eq = token.indexOf('=');
    if (eq !== -1) {
      args[token.slice(2, eq)] = token.slice(eq + 1);
    } else if (argv[i + 1] && !argv[i + 1].startsWith('--')) {
      args[token.slice(2)] = argv[++i];
    } else {
      args[token.slice(2)] = true;
    }
  }
  return args;
}

function baseUrl() {
  const { WP_URL } = requireEnv('WP_URL');
  return WP_URL.replace(/\/+$/, '');
}

function hostingerApiOverride() {
  const host = process.env.WP_API_HOST;
  const header = process.env.WP_HOST_HEADER;
  if (!host || !header) {
    return null;
  }

  return { host, header };
}

function wpFetchViaCurl(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
  const override = hostingerApiOverride();
  if (!override) {
    throw new Error('WP_API_HOST and WP_HOST_HEADER are required for curl transport');
  }

  const url = `http://${override.host}/wp-json${path}`;
  const args = [
    '-sS',
    '-X',
    method,
    '-H',
    `Host: ${override.header}`,
    '-H',
    `Authorization: ${wpAuthHeader()}`,
  ];

  for (const [key, value] of Object.entries(headers)) {
    args.push('-H', `${key}: ${value}`);
  }

  if (body !== undefined) {
    args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  }

  args.push(url);

  const text = execFileSync('curl', args, { encoding: 'utf8' });
  if (raw) {
    return text;
  }

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }

  if (typeof json === 'object' && json !== null && json.code && json.message) {
    throw new Error(`WP ${method} ${path} failed: ${json.message}`);
  }

  return json;
}

export function wpAuthHeader() {
  const { WP_USERNAME, WP_APP_PASSWORD } = requireEnv('WP_USERNAME', 'WP_APP_PASSWORD');
  const token = Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD}`).toString('base64');
  return `Basic ${token}`;
}

/** WordPress REST request with Application Password auth. */
export async function wpFetch(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
  if (hostingerApiOverride()) {
    return wpFetchViaCurl(path, { method, body, headers, raw });
  }

  const url = `${baseUrl()}/wp-json${path}`;
  const init = {
    method,
    redirect: 'follow',
    headers: { Authorization: wpAuthHeader(), ...headers },
  };
  if (body !== undefined) {
    if (body instanceof Buffer || body instanceof Uint8Array) {
      init.body = body;
    } else {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
  }
  const res = await fetch(url, init);
  if (raw) return res;
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  if (!res.ok) {
    const msg = json?.message || res.statusText;
    throw new Error(`WP ${method} ${path} failed (${res.status}): ${msg}`);
  }
  return json;
}

/** Percent-encode per RFC 3986 (OAuth 1.0a requirement). */
function oauthEncode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

/**
 * Build OAuth 1.0a query parameters for WooCommerce over plain HTTP.
 * WooCommerce only accepts key/secret query auth over HTTPS; local dev uses HTTP,
 * so requests must carry an HMAC-SHA256 OAuth signature instead.
 */
function oauthSign(method, urlString, params, consumerKey, consumerSecret) {
  const oauthParams = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA256',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_version: '1.0',
  };
  const all = { ...params, ...oauthParams };
  const paramString = Object.keys(all)
    .sort()
    .map((k) => `${oauthEncode(k)}=${oauthEncode(all[k])}`)
    .join('&');
  const base = [method.toUpperCase(), oauthEncode(urlString), oauthEncode(paramString)].join('&');
  const signature = crypto
    .createHmac('sha256', `${oauthEncode(consumerSecret)}&`)
    .update(base)
    .digest('base64');
  return { ...oauthParams, oauth_signature: signature };
}

/** WooCommerce REST request with OAuth 1.0a signing (works over local HTTP). */
export async function wcFetch(path, { method = 'GET', body, query = {} } = {}) {
  const { WC_CONSUMER_KEY, WC_CONSUMER_SECRET } = requireEnv('WC_CONSUMER_KEY', 'WC_CONSUMER_SECRET');
  const endpoint = `${baseUrl()}/wp-json/wc/v3${path}`;
  const queryParams = Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)]));
  const signed = oauthSign(method, endpoint, queryParams, WC_CONSUMER_KEY, WC_CONSUMER_SECRET);
  const url = new URL(endpoint);
  for (const [k, v] of Object.entries({ ...queryParams, ...signed })) url.searchParams.set(k, v);

  const init = { method, redirect: 'follow', headers: {} };
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(url, init);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  if (!res.ok) {
    const msg = json?.message || res.statusText;
    throw new Error(`WC ${method} ${path} failed (${res.status}): ${msg}`);
  }
  return { status: res.status, data: json, headers: res.headers };
}
