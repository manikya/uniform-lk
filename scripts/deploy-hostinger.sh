#!/usr/bin/env bash
# Sync Uniform.lk theme, WooCommerce, and uploads to Hostinger WordPress hosting.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_USER="${HOSTINGER_USER:-u181949510}"
REMOTE_HOST="${HOSTINGER_HOST:-5.183.10.208}"
REMOTE_PORT="${HOSTINGER_PORT:-65002}"
REMOTE_WP="${HOSTINGER_WP_DIR:-domains/uniform.lk/public_html}"
SSH_KEY="${HOSTINGER_SSH_KEY:-$HOME/.ssh/id_ed25519}"
DOMAIN="${HOSTINGER_DOMAIN:-https://uniform.lk}"
WP_USER="${HOSTINGER_WP_USER:-uniformlk2@gmail.com}"
RUN_SEED="${HOSTINGER_SEED:-1}"

SSH_OPTS=(-p "${REMOTE_PORT}" -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new)
RSYNC_SSH="ssh ${SSH_OPTS[*]}"

ssh_cmd() {
  ssh "${SSH_OPTS[@]}" "${REMOTE_USER}@${REMOTE_HOST}" "$@"
}

WP="wp --path=${REMOTE_WP}"

echo "==> Hostinger deploy: ${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}"

echo "==> Syncing theme (uniform-lk)"
rsync -az --delete \
  -e "${RSYNC_SSH}" \
  "${ROOT}/wp-content/themes/uniform-lk/" \
  "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/wp-content/themes/uniform-lk/"

echo "==> Syncing WooCommerce plugin"
ssh_cmd "mkdir -p ${REMOTE_WP}/wp-content/plugins/woocommerce"
rsync -az \
  -e "${RSYNC_SSH}" \
  "${ROOT}/wp-content/plugins/woocommerce/" \
  "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/wp-content/plugins/woocommerce/"

if [[ -d "${ROOT}/wp-content/uploads" ]]; then
  echo "==> Syncing uploads"
  ssh_cmd "mkdir -p ${REMOTE_WP}/wp-content/uploads"
  rsync -az \
    -e "${RSYNC_SSH}" \
    "${ROOT}/wp-content/uploads/" \
    "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/wp-content/uploads/"
fi

echo "==> Activating plugins and theme"
ssh_cmd bash -s <<REMOTE
set -euo pipefail
WP="${WP}"
DOMAIN="${DOMAIN}"

\${WP} plugin activate woocommerce --quiet 2>/dev/null || true
\${WP} theme activate uniform-lk --quiet
\${WP} option update timezone_string 'Asia/Colombo' --quiet
\${WP} option update blogdescription "Sri Lanka's Professional Uniform Manufacturer & Supplier" --quiet
\${WP} option update woocommerce_coming_soon no --quiet
\${WP} option update woocommerce_store_pages_only no --quiet
\${WP} user update 1 --display_name='Uniform.lk Team' --quiet 2>/dev/null || true
\${WP} rewrite flush --hard --quiet
\${WP} cache flush --quiet
\${WP} litespeed-purge all 2>/dev/null || true

echo "Active theme: \$(\${WP} theme list --status=active --field=name)"
echo "WooCommerce: \$(\${WP} plugin is-active woocommerce && echo active || echo inactive)"
REMOTE

if [[ "${RUN_SEED}" == "1" ]]; then
  echo "==> Creating application password for seed scripts"
  APP_PASS="$(ssh_cmd "${WP} user application-password create ${WP_USER} 'uniform-lk-deploy-$(date +%Y%m%d)' --porcelain")"

  echo "==> Seeding pages"
  WP_URL="${DOMAIN}" \
  WP_USERNAME="${WP_USER}" \
  WP_APP_PASSWORD="${APP_PASS}" \
    node "${ROOT}/scripts/create-pages.mjs" || echo "  ! create-pages failed — check REST API / permalinks"

  echo "==> Seeding blog posts"
  WP_URL="${DOMAIN}" \
  WP_USERNAME="${WP_USER}" \
  WP_APP_PASSWORD="${APP_PASS}" \
    node "${ROOT}/scripts/create-blog-posts.mjs" || echo "  ! create-blog-posts failed"

  if [[ -n "${WC_CONSUMER_KEY:-}" && -n "${WC_CONSUMER_SECRET:-}" ]]; then
    echo "==> Setting category images"
    WP_URL="${DOMAIN}" \
    WP_USERNAME="${WP_USER}" \
    WP_APP_PASSWORD="${APP_PASS}" \
    WC_CONSUMER_KEY="${WC_CONSUMER_KEY}" \
    WC_CONSUMER_SECRET="${WC_CONSUMER_SECRET}" \
      node "${ROOT}/scripts/set-category-images.mjs" || echo "  ! set-category-images failed"
  elif [[ -f "${ROOT}/.env" ]] && grep -q '^WC_CONSUMER_KEY=' "${ROOT}/.env"; then
    set -a
    # shellcheck disable=SC1091
    source "${ROOT}/.env"
    set +a
    if [[ -n "${WC_CONSUMER_KEY:-}" && -n "${WC_CONSUMER_SECRET:-}" ]]; then
      echo "==> Setting category images (from .env)"
      WP_URL="${DOMAIN}" \
      WP_USERNAME="${WP_USER}" \
      WP_APP_PASSWORD="${APP_PASS}" \
      WC_CONSUMER_KEY="${WC_CONSUMER_KEY}" \
      WC_CONSUMER_SECRET="${WC_CONSUMER_SECRET}" \
        node "${ROOT}/scripts/set-category-images.mjs" || echo "  ! set-category-images failed"
    fi
  fi

  if [[ -z "${WC_CONSUMER_KEY:-}" ]] && [[ -f "${ROOT}/.env" ]] && grep -q '^WC_CONSUMER_KEY=' "${ROOT}/.env"; then
    echo "==> Note: Run WooCommerce setup with Hostinger API keys:"
    echo "    Create keys at ${DOMAIN}/wp-admin/admin.php?page=wc-settings&tab=advanced&section=keys"
    echo "    WP_URL=${DOMAIN} WC_CONSUMER_KEY=... WC_CONSUMER_SECRET=... node scripts/setup-woocommerce.mjs"
    echo "    WP_URL=${DOMAIN} WC_CONSUMER_KEY=... WC_CONSUMER_SECRET=... node scripts/create-products.mjs"
  fi
fi

echo "==> Deploy complete: ${DOMAIN}"
