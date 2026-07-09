#!/usr/bin/env bash
# Import legacy Shopify URL redirects into the Redirection plugin on Hostinger.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_USER="${HOSTINGER_USER:-u181949510}"
REMOTE_HOST="${HOSTINGER_HOST:-5.183.10.208}"
REMOTE_PORT="${HOSTINGER_PORT:-65002}"
REMOTE_WP="${HOSTINGER_WP_DIR:-domains/uniform.lk/public_html}"
SSH_KEY="${HOSTINGER_SSH_KEY:-$HOME/.ssh/id_ed25519}"
DOMAIN="${HOSTINGER_DOMAIN:-https://uniform.lk}"
FALLBACK_TARGET="${LEGACY_REDIRECT_FALLBACK:-${DOMAIN}/shop/}"

TSV="${ROOT}/data/legacy-redirects.tsv"
NO_MATCH="${ROOT}/data/legacy-url-no-match.csv"
SSH_OPTS=(-p "${REMOTE_PORT}" -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new)
WP="wp --path=${REMOTE_WP}"

ssh_cmd() {
  ssh "${SSH_OPTS[@]}" "${REMOTE_USER}@${REMOTE_HOST}" "$@"
}

if [[ ! -f "${TSV}" ]]; then
  echo "Missing ${TSV}. Run: npm run audit:legacy-urls" >&2
  exit 1
fi

echo "==> Building redirect list"
REDIRECTS_JSON="$(node - "${TSV}" "${NO_MATCH}" "${DOMAIN}" "${FALLBACK_TARGET}" <<'NODE'
const fs = require('fs');

const [tsvPath, noMatchPath, domain, fallback] = process.argv.slice(2);
const seen = new Set();
const redirects = [];

function add(source, target, title) {
  if (!source || !target || seen.has(source)) return;
  seen.add(source);
  redirects.push({ source, target, title });
}

for (const line of fs.readFileSync(tsvPath, 'utf8').split(/\r?\n/).slice(1)) {
  if (!line.trim()) continue;
  const [source, target, matchType] = line.split('\t');
  add(source, target, `Legacy ${matchType}: ${source}`);
}

add(
  '/collections/healthcare',
  `${domain}/product-category/healthcare-uniforms/`,
  'Legacy collection-map: /collections/healthcare'
);

if (noMatchPath && fs.existsSync(noMatchPath)) {
  for (const line of fs.readFileSync(noMatchPath, 'utf8').split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cols = line.split(',');
    const oldPath = cols[1];
    if (!oldPath) continue;
    add(oldPath, fallback, `Legacy fallback: ${oldPath}`);
  }
}

process.stdout.write(JSON.stringify(redirects));
NODE
)"

IMPORT_PHP="$(mktemp)"
REDIRECTS_FILE="$(mktemp)"
trap 'rm -f "${IMPORT_PHP}" "${REDIRECTS_FILE}"' EXIT

printf '%s' "${REDIRECTS_JSON}" > "${REDIRECTS_FILE}"

cat > "${IMPORT_PHP}" <<'PHP'
<?php
if (!class_exists('Red_Item')) {
    fwrite(STDERR, "Redirection plugin is not loaded.\n");
    exit(1);
}

$json = file_get_contents(getenv('LEGACY_REDIRECTS_FILE'));
$rows = json_decode($json, true);
if (!is_array($rows)) {
    fwrite(STDERR, "Invalid redirect JSON.\n");
    exit(1);
}

global $wpdb;

if (class_exists('Red_Latest_Database')) {
    $latest = new Red_Latest_Database();
    if (!empty($latest->get_missing_tables())) {
        $result = $latest->install();
        if (is_wp_error($result)) {
            fwrite(STDERR, $result->get_error_message() . "\n");
            exit(1);
        }
    }
}

$group_id = (int) $wpdb->get_var("SELECT id FROM {$wpdb->prefix}redirection_groups WHERE status='enabled' ORDER BY id ASC LIMIT 1");
if ($group_id < 1) {
    $group = Red_Group::create('Legacy Shopify URLs', 1);
    $group_id = is_object($group) ? $group->get_id() : 0;
}
if ($group_id < 1) {
    fwrite(STDERR, "No redirection group available.\n");
    exit(1);
}

$created = 0;
$skipped = 0;
$failed = 0;

foreach ($rows as $row) {
    $source = $row['source'] ?? '';
    $target = $row['target'] ?? '';
    $title = $row['title'] ?? $source;

    if ($source === '' || $target === '') {
        $failed++;
        continue;
    }

    $existing = (int) $wpdb->get_var(
        $wpdb->prepare("SELECT id FROM {$wpdb->prefix}redirection_items WHERE url=%s LIMIT 1", $source)
    );
    if ($existing > 0) {
        $skipped++;
        continue;
    }

    $result = Red_Item::create([
        'url' => $source,
        'match_type' => 'url',
        'action_type' => 'url',
        'action_code' => 301,
        'action_data' => ['url' => $target],
        'group_id' => $group_id,
        'title' => $title,
    ]);

    if (is_wp_error($result)) {
        fwrite(STDERR, "Failed {$source}: " . $result->get_error_message() . "\n");
        $failed++;
        continue;
    }

    $created++;
}

echo "created={$created} skipped={$skipped} failed={$failed} total=" . count($rows) . PHP_EOL;
PHP

echo "==> Ensuring Redirection plugin on ${REMOTE_HOST}"
ssh_cmd bash -s <<REMOTE
set -euo pipefail
WP="${WP}"
\${WP} plugin is-active redirection >/dev/null 2>&1 || \${WP} plugin install redirection --activate --quiet
REMOTE

echo "==> Uploading import helper"
scp -P "${REMOTE_PORT}" -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new \
  "${IMPORT_PHP}" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/wp-content/import-legacy-redirects.php" >/dev/null
scp -P "${REMOTE_PORT}" -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new \
  "${REDIRECTS_FILE}" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/wp-content/legacy-redirects.json" >/dev/null

echo "==> Importing $(node -e "console.log(JSON.parse(require('fs').readFileSync('${REDIRECTS_FILE}','utf8')).length)") redirects"
ssh_cmd "LEGACY_REDIRECTS_FILE='${REMOTE_WP}/wp-content/legacy-redirects.json' ${WP} eval-file ${REMOTE_WP}/wp-content/import-legacy-redirects.php"
ssh_cmd "rm -f ${REMOTE_WP}/wp-content/import-legacy-redirects.php ${REMOTE_WP}/wp-content/legacy-redirects.json"

echo "==> Purging LiteSpeed cache (if available)"
ssh_cmd "${WP} litespeed-purge all --quiet 2>/dev/null || true"

echo "==> Sample redirect checks"
for path in /collections/healthcare /blogs/news /pages/about-us /pages/badges.html; do
  code="$(curl -s -o /dev/null -w '%{http_code}' -L --max-redirs 0 "${DOMAIN}${path}" || true)"
  location="$(curl -s -o /dev/null -w '%{redirect_url}' -L --max-redirs 0 "${DOMAIN}${path}" || true)"
  echo "  ${path} -> ${code} ${location}"
done

echo "Done."
