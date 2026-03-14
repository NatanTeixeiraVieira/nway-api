import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  buildDataSourceOptions,
  setupDatabase,
} from '@/shared/infra/database/typeorm/config';
import { CityTypeOrmQuery } from '@/shared/infra/database/typeorm/queries/city.query';
import { PlanTypeOrmQuery } from '@/shared/infra/database/typeorm/queries/plan.query';
import { StateTypeOrmQuery } from '@/shared/infra/database/typeorm/queries/state.query';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { Inject, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: async (env: EnvConfigService) => {
        const options = buildDataSourceOptions(env);
        await setupDatabase(options as PostgresConnectionOptions);

        if (options.migrationsRun || options.synchronize) {
          throw new Error(
            [
              'Forbidden TypeORM configuration detected.',
              'Automatic schema changes are not allowed in this project: `synchronize` and `migrationsRun`. Current config: \n',
              `    synchronize: ${options.synchronize} \n`,
              `    migrationsRun: ${options.migrationsRun} \n`,
              'All database changes must be applied explicitly via migrations.',
              'Please disable `synchronize` and `migrationsRun` options and use the migration CLI instead. \n',
            ].join(''),
          );
        }

        return options;
      },
      async dataSourceFactory(options) {
        if (!options) {
          throw new Error('Invalid options passed');
        }

        return addTransactionalDataSource(new DataSource(options));
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    TypeOrmModule.forFeature([PlanSchema, CitySchema, StateSchema]),
  ],
  providers: [
    {
      provide: Providers.UNIT_OF_WORK,
      useClass: UnitOfWorkTypeOrm,
    },
    {
      provide: Providers.PLAN_QUERY,
      useClass: PlanTypeOrmQuery,
    },
    {
      provide: Providers.CITY_QUERY,
      useClass: CityTypeOrmQuery,
    },
    {
      provide: Providers.STATE_QUERY,
      useClass: StateTypeOrmQuery,
    },
  ],
  exports: [
    Providers.UNIT_OF_WORK,
    Providers.PLAN_QUERY,
    Providers.CITY_QUERY,
    Providers.STATE_QUERY,
  ],
})
export class DatabaseModule {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
  ) {}

  async onApplicationBootstrap() {
    if (['development', 'test'].includes(this.envConfigService.getNodeEnv())) {
      await this.dataSource.query(`
      CREATE SCHEMA IF NOT EXISTS test;

      DO $$
      DECLARE
          r RECORD;
      BEGIN
          FOR r IN
              SELECT tablename
              FROM pg_tables
              WHERE schemaname = 'public'
          LOOP
              EXECUTE format(
                  'CREATE TABLE IF NOT EXISTS test.%I (LIKE public.%I INCLUDING ALL)',
                  r.tablename,
                  r.tablename
              );
          END LOOP;
      END
      $$;
    `);
    }
  }
}
