import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Client, ClientConfig } from 'pg';
import { DataSourceOptions } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

type DataSourceOptionsBuilder = (
  envConfig: EnvConfigService,
) => DataSourceOptions;

const moduleName = process.env.npm_config_module || '';

const buildSslOptions = (
  envConfigService: EnvConfigService,
): PostgresConnectionOptions['ssl'] => {
  if (!envConfigService.getDbSsl()) return false;

  const caPath = envConfigService.getDbSslCaPath();

  // Without a CA the connection is still encrypted, but the server's identity
  // is not verified.
  return caPath
    ? { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true }
    : { rejectUnauthorized: false };
};

async function createSchema(options: PostgresConnectionOptions) {
  const appClient = new Client({
    host: options.host,
    port: options.port,
    user: options.username,
    password: options.password,
    database: options.database,
    ssl: options.ssl as ClientConfig['ssl'],
  });

  try {
    await appClient.connect();

    const schemaExists = await appClient.query(
      `
        SELECT 1
        FROM information_schema.schemata
        WHERE schema_name = $1
      `,
      [options.schema],
    );

    if (schemaExists.rowCount === 0) {
      await appClient.query(`CREATE SCHEMA IF NOT EXISTS "${options.schema}"`);
    }
  } catch (error) {
    console.error('Error while creating schema:', error);
  } finally {
    await appClient.end();
  }
}

export async function setupDatabase(options: PostgresConnectionOptions) {
  const client = new Client({
    host: options.host,
    port: options.port,
    user: options.username,
    password: options.password,
    database: 'postgres',
    ssl: options.ssl as ClientConfig['ssl'],
  });

  try {
    await client.connect();

    const dbResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [options.database],
    );
    if (dbResult.rowCount === 0) {
      await client.query(`CREATE DATABASE "${options.database}"`);
    }

    const schemaExists = await client.query(
      `
      SELECT schema_name FROM information_schema.schemata WHERE schema_name = $1
    `,
      [options.schema],
    );

    if (schemaExists.rowCount === 0) {
      await client.query(`CREATE SCHEMA IF NOT EXISTS "${options.schema}"`);
    }
  } catch (error) {
    console.error('Error while create database or schema:', error);
  } finally {
    await client.end();
  }

  if (options.schema) {
    await createSchema(options);
  }
}

export const buildDataSourceOptions: DataSourceOptionsBuilder = (
  envConfigService: EnvConfigService,
) => ({
  type: 'postgres',
  host: envConfigService.getDbHost(),
  port: envConfigService.getDbPort(),
  username: envConfigService.getDbUsername(),
  password: envConfigService.getDbPassword(),
  database: envConfigService.getDbName(),
  schema: envConfigService.getDbSchema(),
  ssl: buildSslOptions(envConfigService),
  extra: {
    max: envConfigService.getDbPoolMax(),
    // uuid-ossp/pg_trgm extensions live in "public" locally and in
    // "extensions" on Supabase; keep both in the path so unqualified functions
    // like uuid_generate_v4() resolve, while unqualified DDL still lands in
    // the target schema (first entry).
    options: `-c search_path=${envConfigService.getDbSchema()},public,extensions`,
  },
  entities: [
    // path.resolve(
    //   __dirname,
    //   '../../../../shared/infra/database/typeorm/schemas/*.schema.{ts,js}',
    // ),
    // path.resolve(
    //   __dirname,
    //   `../../../../**/${moduleName}/infra/database/typeorm/schemas/*.schema.{ts,js}`,
    // ),
    path.resolve(
      __dirname,
      '../../../../**/infra/database/typeorm/schemas/*.schema.{ts,js}',
    ),
  ],
  migrations: [
    path.join(
      __dirname,
      '../../../../**/infra/database/typeorm/migrations/*.{ts,js}',
    ),
  ],
  synchronize: false,
  migrationsRun: false,
});
