#!/usr/bin/env bash
# Configure WP Mail SMTP for Zoho and align WooCommerce sender addresses.
#
# Requires a Zoho Mail app-specific password for info@uniform.lk:
#   Zoho Mail → Settings → Security → App Passwords → Generate
#
# Usage:
#   ZOHO_SMTP_APP_PASSWORD='your-app-password' bash scripts/setup-zoho-smtp.sh
set -euo pipefail

REMOTE_USER="${HOSTINGER_USER:-u181949510}"
REMOTE_HOST="${HOSTINGER_HOST:-5.183.10.208}"
REMOTE_PORT="${HOSTINGER_PORT:-65002}"
REMOTE_WP="${HOSTINGER_WP_DIR:-domains/uniform.lk/public_html}"
SSH_KEY="${HOSTINGER_SSH_KEY:-$HOME/.ssh/id_ed25519}"
WP="wp --path=${REMOTE_WP}"

ZOHO_SMTP_USER="${ZOHO_SMTP_USER:-info@uniform.lk}"
ZOHO_SMTP_FROM_NAME="${ZOHO_SMTP_FROM_NAME:-Uniform.lk}"
ZOHO_SMTP_HOST="${ZOHO_SMTP_HOST:-smtp.zoho.com}"
ZOHO_SMTP_PORT="${ZOHO_SMTP_PORT:-465}"
ZOHO_SMTP_ENCRYPTION="${ZOHO_SMTP_ENCRYPTION:-ssl}"
ZOHO_SMTP_APP_PASSWORD="${ZOHO_SMTP_APP_PASSWORD:-}"

if [[ -z "${ZOHO_SMTP_APP_PASSWORD}" ]]; then
  echo "Error: set ZOHO_SMTP_APP_PASSWORD (Zoho Mail app-specific password for ${ZOHO_SMTP_USER})."
  echo "Create one at: Zoho Mail → Settings → Security → App Passwords"
  exit 1
fi

SSH_OPTS=(-p "${REMOTE_PORT}" -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new)

echo "==> Ensuring WP Mail SMTP is active"
ssh "${SSH_OPTS[@]}" "${REMOTE_USER}@${REMOTE_HOST}" \
  "${WP} plugin is-active wp-mail-smtp >/dev/null 2>&1 || ${WP} plugin activate wp-mail-smtp --quiet"

echo "==> Configuring Zoho SMTP (${ZOHO_SMTP_USER} via ${ZOHO_SMTP_HOST})"
ssh "${SSH_OPTS[@]}" "${REMOTE_USER}@${REMOTE_HOST}" \
  ZOHO_SMTP_APP_PASSWORD="${ZOHO_SMTP_APP_PASSWORD}" \
  ZOHO_SMTP_USER="${ZOHO_SMTP_USER}" \
  ZOHO_SMTP_FROM_NAME="${ZOHO_SMTP_FROM_NAME}" \
  ZOHO_SMTP_HOST="${ZOHO_SMTP_HOST}" \
  ZOHO_SMTP_PORT="${ZOHO_SMTP_PORT}" \
  ZOHO_SMTP_ENCRYPTION="${ZOHO_SMTP_ENCRYPTION}" \
  bash -s <<'REMOTE'
set -euo pipefail
WP="wp --path=domains/uniform.lk/public_html"

wp --path=domains/uniform.lk/public_html eval '
$pass = getenv("ZOHO_SMTP_APP_PASSWORD");
$user = getenv("ZOHO_SMTP_USER") ?: "info@uniform.lk";
$from_name = getenv("ZOHO_SMTP_FROM_NAME") ?: "Uniform.lk";
$host = getenv("ZOHO_SMTP_HOST") ?: "smtp.zoho.com";
$port = (int) (getenv("ZOHO_SMTP_PORT") ?: 465);
$encryption = getenv("ZOHO_SMTP_ENCRYPTION") ?: "ssl";

if (!$pass) { echo "Missing ZOHO_SMTP_APP_PASSWORD\n"; exit(1); }
if (!class_exists("WPMailSMTP\\Helpers\\Crypto")) { echo "WP Mail SMTP not loaded\n"; exit(1); }

$encrypted = WPMailSMTP\\Helpers\\Crypto::encrypt($pass);
$options = get_option("wp_mail_smtp", []);
$options["mail"] = array_merge($options["mail"] ?? [], [
  "mailer" => "smtp",
  "from_email" => $user,
  "from_name" => $from_name,
  "from_email_force" => true,
  "from_name_force" => true,
  "return_path" => false,
]);
$options["smtp"] = array_merge($options["smtp"] ?? [], [
  "host" => $host,
  "port" => $port,
  "encryption" => $encryption,
  "autotls" => false,
  "auth" => true,
  "user" => $user,
  "pass" => $encrypted,
]);
update_option("wp_mail_smtp", $options, false);
update_option("woocommerce_email_from_address", $user);
update_option("woocommerce_email_from_name", $from_name);
echo "SMTP configured for {$user}\n";
'

echo "==> Sending test email"
wp --path=domains/uniform.lk/public_html eval "
\$sent = wp_mail(getenv('ZOHO_SMTP_USER') ?: 'info@uniform.lk', 'Uniform.lk SMTP test', 'Zoho SMTP is configured on uniform.lk.');
echo \$sent ? \"Test email sent\n\" : \"Test email failed — check WP Mail SMTP → Email Log\n\";
"
REMOTE

echo "==> Done"
