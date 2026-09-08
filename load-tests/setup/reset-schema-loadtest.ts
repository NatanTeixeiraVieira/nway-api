// LOAD TEST ONLY - run with `pnpm loadtest:reset-schema`, always against
// .env.loadtest. Mirrors scripts/e2e-reset-schema.ts (kept as a separate
// copy — that script hardcodes .env.test, see its own docstring).
//
// Drops and recreates the `loadtest` Postgres schema so every fresh seed
// starts from a clean slate. Never touches any schema but the one named in
// DB_SCHEMA — refuses to run against `public`.

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../../.env.loadtest') });

import { Client } from 'pg';

async function main() {
  const schema = process.env.DB_SCHEMA;

  if (!schema || schema === 'public') {
    throw new Error(
      `[reset-schema] refusing to reset schema "${schema}" — DB_SCHEMA must be a dedicated non-public schema in .env.loadtest`,
    );
  }

  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  await client.connect();

  try {
    await client.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await client.query(`CREATE SCHEMA "${schema}"`);
    console.log(`[reset-schema] reset schema "${schema}"`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
