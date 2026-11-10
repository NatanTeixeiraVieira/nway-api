#!/usr/bin/env bash
# docker compose with the production files. E.g.: ./scripts/dc.sh logs -f api
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

exec docker compose \
  --env-file .env.production \
  --env-file .env.image \
  -f docker-compose.prod.yaml \
  "$@"
