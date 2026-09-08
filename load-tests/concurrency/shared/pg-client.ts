import { config } from 'dotenv';
import path from 'node:path';
import { Pool } from 'pg';

config({ path: path.join(__dirname, '../../../.env.loadtest') });

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // TypeORM's DB_SCHEMA is applied via search_path, not a connection option —
  // every query in this pool must run against the loadtest schema, never
  // `public`, so every borrowed client gets it set once up front.
  options: `-c search_path=${process.env.DB_SCHEMA}`,
});
