import { buildDataSourceOptions } from '@/shared/infra/database/typeorm/config';
import {
  ConfigService,
  EnvConfigServiceFactory,
} from '@/shared/infra/env-config/env-config.module';
import { DataSource } from 'typeorm';

export default new DataSource(
  buildDataSourceOptions(EnvConfigServiceFactory.create(new ConfigService())),
);
