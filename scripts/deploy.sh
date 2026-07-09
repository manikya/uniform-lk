#!/usr/bin/env bash
# Former VPS deploy target (uniformlk.capricon.lk) — decommissioned 2026-07-08.
set -euo pipefail

cat <<'EOF'
uniformlk.capricon.lk on 187.127.113.23 has been removed.

Production: https://uniform.lk (Hostinger)

  npm run deploy:hostinger

Local development:

  npm run docker:up

See infra/hostinger/README.md and infra/vps/README.md
EOF

exit 1
