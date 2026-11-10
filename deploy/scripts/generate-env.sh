#!/usr/bin/env bash
# Generates deploy/.env.production and deploy/supabase/setup.generated.sql with
# random secrets. Run once on your machine. Both outputs are gitignored.
set -euo pipefail

deploy_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
env_file="$deploy_dir/.env.production"
sql_file="$deploy_dir/supabase/setup.generated.sql"

if [[ -e "$env_file" || -e "$sql_file" ]]; then
  echo "Refusing to overwrite $env_file or $sql_file. Remove them first if you really want new secrets." >&2
  exit 1
fi

umask 077
cp "$deploy_dir/env.production.example" "$env_file"
cp "$deploy_dir/supabase/setup.sql" "$sql_file"

# Hex only: these values are embedded in connection URIs and SQL strings.
for name in \
  COOKIES_SECRET \
  NWAY_APP_DB_PASSWORD \
  KC_DB_PASSWORD \
  KEYCLOACK_ADMIN_PASSWORD \
  KEYCLOACK_ADMIN_USER_PASSWORD \
  SUPER_ADMIN_PASSWORD; do
  secret="$(openssl rand -hex 32)"
  sed -i "s/__${name}__/${secret}/g" "$env_file" "$sql_file"
done

echo "Created:"
echo "  $env_file  (fill in the empty values and PROJECT_REF)"
echo "  $sql_file  (run once in the Supabase SQL Editor)"
