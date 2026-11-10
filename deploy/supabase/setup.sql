-- Run once in the Supabase SQL Editor, using the setup.generated.sql produced
-- by scripts/generate-env.sh (same content, with the real passwords).
--
-- The application lives in its own schema instead of "public" because Supabase
-- exposes "public" through its auto-generated Data API.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE ROLE nway_app LOGIN PASSWORD '__NWAY_APP_DB_PASSWORD__';
CREATE ROLE keycloak LOGIN PASSWORD '__KC_DB_PASSWORD__';

-- Required for "CREATE SCHEMA ... AUTHORIZATION" by the current user.
GRANT nway_app, keycloak TO CURRENT_USER;

CREATE SCHEMA nway AUTHORIZATION nway_app;
CREATE SCHEMA keycloak AUTHORIZATION keycloak;

GRANT USAGE ON SCHEMA extensions TO nway_app, keycloak;

-- Set on the role because the connection pooler may not forward the startup
-- "options" parameter that the application also sends.
ALTER ROLE nway_app SET search_path = nway, public, extensions;
ALTER ROLE keycloak SET search_path = keycloak;

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', true),
  ('logos', 'logos', true),
  ('favicons', 'favicons', true)
ON CONFLICT (id) DO NOTHING;
