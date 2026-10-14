import { buildDataSourceOptions } from '@/shared/infra/database/typeorm/config';
import {
  ConfigService,
  EnvConfigServiceFactory,
} from '@/shared/infra/env-config/env-config.module';
import { DataSource } from 'typeorm';
import {
  addTransactionalDataSource,
  initializeTransactionalContext,
  StorageDriver,
} from 'typeorm-transactional';

const ALLOWED_SCHEMAS = ['test'];

let dataSource: DataSource | null = null;

// Same DataSource options and typeorm-transactional wiring the app uses, so
// UnitOfWorkTypeOrm and the injected repositories share one real transaction
// exactly as they do at runtime. One per test file: typeorm-transactional
// only accepts a single "default" data source per process.
export async function getIntegrationDataSource(): Promise<DataSource> {
  if (dataSource) return dataSource;

  const options = buildDataSourceOptions(
    EnvConfigServiceFactory.create(new ConfigService()),
  );

  const schema = 'schema' in options ? options.schema : undefined;

  // These tests insert and delete rows; never let them run against the
  // development or any other schema by accident.
  if (!schema || !ALLOWED_SCHEMAS.includes(schema)) {
    throw new Error(
      `Integration tests refuse to run against schema "${schema}"`,
    );
  }

  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  dataSource = addTransactionalDataSource(new DataSource(options));
  await dataSource.initialize();

  return dataSource;
}

export async function closeIntegrationDataSource(): Promise<void> {
  await dataSource?.destroy();
  dataSource = null;
}
