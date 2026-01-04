import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  buildDataSourceOptions,
  setupDatabase,
} from '@/shared/infra/database/typeorm/config';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { EntityClassOrSchema } from '@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type';
import fg from 'fast-glob';
import { Repository } from 'typeorm';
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
  const module = await Test.createTestingModule({
    imports: [
      EnvConfigModule,
      TypeOrmModule.forRootAsync({
        useFactory: async (env: EnvConfigService) => {
          const dataSourceOptions = buildDataSourceOptions(env);
          const schemas = await loadSchemasByGlob(
            (dataSourceOptions.entities ?? []) as string[],
          );
          console.log('🚀 ~ setupTestingModule ~ schemas:', schemas);

          await setupDatabase(dataSourceOptions as PostgresConnectionOptions);
          return { ...dataSourceOptions, synchronize: true, entities: schemas };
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
