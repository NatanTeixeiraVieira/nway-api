#!/usr/bin/env bash
# Idempotent deploy, run on the server by CI. It is also the manual way to roll
# back: API_IMAGE=... API_IMAGE_TAG=<old sha> ./scripts/deploy.sh
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

: "${API_IMAGE:?API_IMAGE is required}"
: "${API_IMAGE_TAG:?API_IMAGE_TAG is required}"
export API_IMAGE API_IMAGE_TAG

log() { printf '\n==> %s\n' "$*"; }
fail() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }
compose() { docker compose --env-file .env.production -f docker-compose.prod.yaml "$@"; }

log "Validating configuration"
[[ -f .env.production ]] || fail ".env.production not found"
[[ -s certs/supabase-ca.crt ]] || fail "certs/supabase-ca.crt not found"

empty_vars="$(grep -E '^[A-Z_0-9]+=$' .env.production | cut -d= -f1 | paste -sd' ' || true)"
[[ -z "$empty_vars" ]] || fail "empty variables in .env.production: $empty_vars"
if grep -qE '^[A-Z_0-9]+=.*PROJECT_REF' .env.production; then
  fail "replace PROJECT_REF in .env.production with the Supabase project reference"
fi

touch .env.keycloak-keys
chmod 600 .env.keycloak-keys

previous_tag=""
if [[ -f .env.image ]]; then
  previous_tag="$(sed -n 's/^API_IMAGE_TAG=//p' .env.image)"
fi

log "Getting image $API_IMAGE:$API_IMAGE_TAG"
docker image inspect "$API_IMAGE:$API_IMAGE_TAG" >/dev/null 2>&1 \
  || docker pull "$API_IMAGE:$API_IMAGE_TAG"

log "Starting infrastructure"
compose up -d --wait --wait-timeout 600 keycloak

log "Syncing Keycloak public keys"
compose run --rm --no-deps -T keycloak-keys > .env.keycloak-keys.tmp
mv .env.keycloak-keys.tmp .env.keycloak-keys
chmod 600 .env.keycloak-keys

# Before the API: it writes to tables from these migrations during boot. If this
# fails, the running version is left untouched.
log "Running migrations"
compose run --rm --no-deps -T migrate

log "Starting the API"
if ! compose up -d --wait --wait-timeout 180 api; then
  compose logs --tail 80 api || true

  if [[ -n "$previous_tag" ]]; then
    log "Health check failed, rolling back to $previous_tag"
    API_IMAGE_TAG="$previous_tag" compose up -d --wait --wait-timeout 180 api
  fi

  fail "the new version did not become healthy"
fi

log "Starting nginx and the tunnel"
compose up -d --wait --wait-timeout 60 nginx
compose up -d cloudflared

log "Checking the API through nginx"
api_domain="$(sed -n 's/^API_DOMAIN=//p' .env.production)"
for attempt in {1..12}; do
  if compose exec -T nginx wget -q -O /dev/null \
    --header "Host: $api_domain" http://127.0.0.1/api/health; then
    break
  fi

  [[ "$attempt" -lt 12 ]] || fail "the API did not answer through nginx"
  sleep 5
done

printf 'API_IMAGE=%s\nAPI_IMAGE_TAG=%s\n' "$API_IMAGE" "$API_IMAGE_TAG" > .env.image

log "Removing old images"
docker image ls "$API_IMAGE" --format '{{.Tag}}' | while read -r tag; do
  if [[ "$tag" != "$API_IMAGE_TAG" && "$tag" != "$previous_tag" ]]; then
    docker image rm "$API_IMAGE:$tag" >/dev/null || true
  fi
done
docker image prune -f >/dev/null

log "Deployed $API_IMAGE:$API_IMAGE_TAG"
