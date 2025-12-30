import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  buildDataSourceOptions,
  setupDatabase,
} from '@/shared/infra/database/typeorm/config';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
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
  ],
  providers: [{ provide: Providers.UNIT_OF_WORK, useClass: UnitOfWorkTypeOrm }],
  exports: [Providers.UNIT_OF_WORK],
})
export class DatabaseModule {}
