import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  buildDataSourceOptions,
  setupDatabase,
} from '@/shared/infra/database/typeorm/config';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { EntityClassOrSchema } from '@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type';
import fg from 'fast-glob';
import { DataSource, Repository } from 'typeorm';
import {
  addTransactionalDataSource,
  getDataSourceByName,
  initializeTransactionalContext,
  StorageDriver,
} from 'typeorm-transactional';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

type OrmSchema<T = any> = EntityClassOrSchema & {
  new (...args: any[]): T;
};

type ModuleOptions<TSchemas extends readonly OrmSchema[]> = {
  schemas: TSchemas;
};

type RepositoriesFromSchemas<TSchemas extends readonly OrmSchema[]> = {
  [K in keyof TSchemas]: Repository<InstanceType<TSchemas[K]>>;
};

export async function setupTestingModule<TSchemas extends readonly OrmSchema[]>(
  options: ModuleOptions<TSchemas>,
): Promise<TestingModule> {
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const module = await Test.createTestingModule({
    imports: [
      EnvConfigModule,
      TypeOrmModule.forRootAsync({
        useFactory: async (env: EnvConfigService) => {
          const dataSourceOptions = buildDataSourceOptions(env);

          const schemas: EntityClassOrSchema[] =
            options.schemas && options.schemas.length > 0
              ? (options.schemas as unknown as EntityClassOrSchema[])
              : await loadSchemasByGlob(
                  (dataSourceOptions.entities ?? []) as string[],
                );

          await setupDatabase(dataSourceOptions as PostgresConnectionOptions);
          return {
            ...dataSourceOptions,
            migrations: undefined,
            synchronize: true,
            entities: schemas,
            extra: {
              options: '-c search_path=test,public',
            },
          };
        },
        async dataSourceFactory(options) {
          if (!options) {
            throw new Error('Invalid options passed');
          }

          const existing = getDataSourceByName('default');
          if (existing) {
            return existing;
          }

          return addTransactionalDataSource(new DataSource(options));
        },
        inject: [Providers.ENV_CONFIG_SERVICE],
      }),
      TypeOrmModule.forFeature([...options.schemas]),
    ],
  }).compile();

  return module;
}

export async function setupTesting<
  const TSchemas extends readonly OrmSchema[],
>(options: {
  module: ModuleOptions<TSchemas>;
}): Promise<{
  module: TestingModule;
  repositories: RepositoriesFromSchemas<TSchemas>;
}> {
  const module = await setupTestingModule(options.module);

  const repositories = options.module.schemas.map((schema) =>
    module.get<Repository<any>>(getRepositoryToken(schema)),
  ) as RepositoriesFromSchemas<TSchemas>;

  return {
    module,
    repositories,
  };
}

export function getRepositories<const TSchemas extends readonly OrmSchema[]>(
  module: TestingModule,
  schemas: TSchemas,
): RepositoriesFromSchemas<TSchemas> {
  return schemas.map((schema) =>
    module.get<Repository<any>>(getRepositoryToken(schema)),
  ) as RepositoriesFromSchemas<TSchemas>;
}

export async function loadSchemasByGlob(
  patterns: string[],
): Promise<EntityClassOrSchema[]> {
  const files = await fg(patterns, {
    absolute: true,
    onlyFiles: true,
  });

  const schemas: EntityClassOrSchema[] = [];

  for (const file of files) {
    const module = await import(file);

    for (const exported of Object.values(module)) {
      if (typeof exported === 'function') {
        schemas.push(exported as EntityClassOrSchema);
      }
    }
  }

  return schemas;
}
