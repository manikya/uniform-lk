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

if [[ -f "${ROOT}/llms.txt" ]]; then
  echo "==> Syncing llms.txt"
  rsync -az \
    -e "${RSYNC_SSH}" \
    "${ROOT}/llms.txt" \
    "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_WP}/llms.txt"
fi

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
\${WP} plugin is-active wp-mail-smtp >/dev/null 2>&1 || \${WP} plugin install wp-mail-smtp --activate --quiet 2>/dev/null || true
for plugin in facebook-for-woocommerce google-listings-and-ads redirection; do
  \${WP} plugin is-active "\${plugin}" >/dev/null 2>&1 || \${WP} plugin install "\${plugin}" --activate --quiet 2>/dev/null || true
done
\${WP} plugin is-active redirection >/dev/null 2>&1 && \${WP} eval '
if (class_exists("Red_Latest_Database")) {
  \$latest = new Red_Latest_Database();
  if (!empty(\$latest->get_missing_tables())) {
    \$latest->install();
  }
}
' --quiet 2>/dev/null || true
if [[ -n "\${UNIFORM_LK_GA4_ID:-}" ]]; then
  \${WP} option update uniform_lk_ga4_id "\${UNIFORM_LK_GA4_ID}" --quiet
fi
if [[ -n "\${UNIFORM_LK_GOOGLE_SITE_VERIFICATION:-}" ]]; then
  \${WP} option update uniform_lk_google_site_verification "\${UNIFORM_LK_GOOGLE_SITE_VERIFICATION}" --quiet
fi
\${WP} theme activate uniform-lk --quiet
\${WP} option update timezone_string 'Asia/Colombo' --quiet
\${WP} option update blogdescription "Sri Lanka's Professional Uniform Manufacturer & Supplier" --quiet
\${WP} option update woocommerce_coming_soon no --quiet
\${WP} option update woocommerce_store_pages_only no --quiet
\${WP} option update woocommerce_default_country LK --quiet
\${WP} option update woocommerce_allowed_countries specific --quiet
\${WP} option update woocommerce_specific_allowed_countries '["LK"]' --format=json --quiet
\${WP} option update woocommerce_ship_to_countries specific --quiet
\${WP} option update woocommerce_specific_ship_to_countries '["LK"]' --format=json --quiet
\${WP} option update woocommerce_checkout_phone_field required --quiet
\${WP} option update woocommerce_checkout_company_field hidden --quiet
\${WP} eval '
\$checkout_id = (int) wc_get_page_id( "checkout" );
if ( \$checkout_id > 0 ) {
	\$content = (string) get_post_field( "post_content", \$checkout_id );
	\$pattern = "/<!-- wp:woocommerce\\/checkout-shipping-methods-block -->.*?<!-- \\/wp:woocommerce\\/checkout-shipping-methods-block -->\\s*/s";
	\$fixed   = preg_replace( \$pattern, "", \$content, 1, \$count );
	if ( \$count > 0 && \$fixed !== \$content ) {
		wp_update_post(
			array(
				"ID"           => \$checkout_id,
				"post_content" => \$fixed,
			)
		);
		echo "Removed duplicate checkout shipping-methods block\n";
	}
}
' --quiet 2>/dev/null || true
\${WP} user update 1 --display_name='Uniform.lk Team' --quiet 2>/dev/null || true
\${WP} litespeed-option set optm-css_comb 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set optm-css_min 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set optm-js_comb 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set optm-js_min 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set optm-js_defer 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set media-lazy 1 --quiet 2>/dev/null || true
\${WP} litespeed-option set cache-browser 1 --quiet 2>/dev/null || true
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

  echo "==> Seeding keyword research blog posts"
  WP_URL="${DOMAIN}" \
  WP_USERNAME="${WP_USER}" \
  WP_APP_PASSWORD="${APP_PASS}" \
    node "${ROOT}/scripts/create-keyword-blog-posts.mjs" || echo "  ! create-keyword-blog-posts failed"

  run_wc_script() {
    local label="$1"
    local script="$2"
    echo "==> ${label}"
    WP_URL="${DOMAIN}" \
    WP_USERNAME="${WP_USER}" \
    WP_APP_PASSWORD="${APP_PASS}" \
    WC_CONSUMER_KEY="${WC_CONSUMER_KEY}" \
    WC_CONSUMER_SECRET="${WC_CONSUMER_SECRET}" \
      node "${ROOT}/scripts/${script}" || echo "  ! ${script} failed"
  }

  if [[ -n "${WC_CONSUMER_KEY:-}" && -n "${WC_CONSUMER_SECRET:-}" ]]; then
    run_wc_script "Upgrading products to variable (sizes/colors)" "upgrade-to-variable.mjs"
    run_wc_script "Setting category images" "set-category-images.mjs"
  elif [[ -f "${ROOT}/.env" ]] && grep -q '^WC_CONSUMER_KEY=' "${ROOT}/.env"; then
    set -a
    # shellcheck disable=SC1091
    source "${ROOT}/.env"
    set +a
    if [[ -n "${WC_CONSUMER_KEY:-}" && -n "${WC_CONSUMER_SECRET:-}" ]]; then
      run_wc_script "Upgrading products to variable (sizes/colors, from .env)" "upgrade-to-variable.mjs"
      run_wc_script "Setting category images (from .env)" "set-category-images.mjs"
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
