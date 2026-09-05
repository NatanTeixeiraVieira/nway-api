// E2E ONLY - run with `pnpm e2e:reset-schema`, always against .env.test.
//
// Drops and recreates the `test` Postgres schema so every E2E run starts
// from a clean slate — migrations and e2e-seed.ts run fresh after this,
// so establishments/customers are always newly created (never the "already
// exists, skip catalog" branch in e2e-seed.ts). Never touches any schema
// but the one named in DB_SCHEMA.

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../.env.test') });

import { Client } from 'pg';

async function main() {
  const schema = process.env.DB_SCHEMA;

  if (!schema || schema === 'public') {
    throw new Error(
      `[reset-schema] refusing to reset schema "${schema}" — DB_SCHEMA must be a dedicated non-public schema in .env.test`,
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
