import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  buildDataSourceOptions,
  setupDatabase,
} from '@/shared/infra/database/typeorm/config';
import { CityTypeOrmQuery } from '@/shared/infra/database/typeorm/queries/city.query';
import { PlanTypeOrmQuery } from '@/shared/infra/database/typeorm/queries/plan.query';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: async (env: EnvConfigService) => {
        const options = buildDataSourceOptions(env);
        await setupDatabase(options as PostgresConnectionOptions);
        return options;
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    TypeOrmModule.forFeature([PlanSchema, CitySchema]),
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
  ],
  exports: [
    Providers.UNIT_OF_WORK,
    Providers.UNIT_OF_WORK,
    Providers.PLAN_QUERY,
    Providers.CITY_QUERY,
  ],
})
export class DatabaseModule {}
