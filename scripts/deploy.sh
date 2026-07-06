#!/usr/bin/env bash
# Sync Uniform.lk to the VPS and (re)start the production Docker stack.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_USER="${DEPLOY_USER:-root}"
REMOTE_HOST="${DEPLOY_HOST:-187.127.113.23}"
REMOTE_DIR="${DEPLOY_DIR:-/opt/uniformlk}"
DOMAIN="${DEPLOY_DOMAIN:-uniformlk.capricon.lk}"
SSH_KEY="${DEPLOY_SSH_KEY:-$HOME/.ssh/id_ed25519}"
COMPOSE="docker compose -f docker-compose.yml -f docker-compose.prod.yml"

ssh_cmd() {
  ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new "${REMOTE_USER}@${REMOTE_HOST}" "$@"
}

echo "==> Syncing to ${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}"
ssh_cmd "mkdir -p ${REMOTE_DIR}"
rsync -az --delete \
  -e "ssh -i ${SSH_KEY} -o StrictHostKeyChecking=accept-new" \
  --exclude node_modules/ \
  --exclude .git/ \
  --exclude data/backups/ \
  --exclude '.env' \
  "${ROOT}/" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/"

if [[ -f "${ROOT}/.env" ]]; then
  echo "==> Uploading .env (production URL)"
  scp -i "${SSH_KEY}" -o StrictHostKeyChecking=accept-new "${ROOT}/.env" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/.env"
  ssh_cmd "sed -i 's|^WP_URL=.*|WP_URL=https://${DOMAIN}|' ${REMOTE_DIR}/.env"
fi

echo "==> Remote setup"
ssh_cmd bash -s <<REMOTE
set -euo pipefail
cd "${REMOTE_DIR}"
COMPOSE="${COMPOSE}"
DOMAIN="${DOMAIN}"

if [[ ! -f .env ]]; then
  echo "Missing .env on server — copy from local before deploying."
  exit 1
fi

\${COMPOSE} up -d

echo "==> Updating WordPress URLs"
\${COMPOSE} run --rm wpcli wp option update home "https://\${DOMAIN}" --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp option update siteurl "https://\${DOMAIN}" --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp search-replace 'http://localhost:8091' "https://\${DOMAIN}" --all-tables --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp search-replace 'assets/generated/images/about-team.webp' 'assets/generated/images/site/about-team.webp' --all-tables --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp search-replace 'assets/generated/images/homepage-hero.webp' 'assets/generated/images/site/homepage-hero.webp' --all-tables --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp search-replace 'assets/generated/images/bulk-order-banner.webp' 'assets/generated/images/site/bulk-order-banner.webp' --all-tables --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp rewrite flush --hard --allow-root --quiet || true
\${COMPOSE} run --rm wpcli wp cache flush --allow-root --quiet || true

\${COMPOSE} ps

# Install nginx vhost if missing
if ! grep -q 'uniformlk.capricon.lk' /etc/nginx/sites-enabled/edge.conf 2>/dev/null; then
  echo "==> Installing nginx config for \${DOMAIN}"
  cat infra/vps/uniformlk.nginx.conf >> /etc/nginx/sites-enabled/edge.conf
  nginx -t && systemctl reload nginx
fi
REMOTE

echo "==> Deploy complete: https://${DOMAIN}"
