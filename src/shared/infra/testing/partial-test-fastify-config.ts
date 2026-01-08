import { ModuleMetadata } from '@nestjs/common';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test, TestingModuleOptions } from '@nestjs/testing';

export type CloseTest = () => Promise<void>;

export async function partialTestFastifyConfig(
  metadata: ModuleMetadata,
  options?: TestingModuleOptions & {
    globalFilters?: any[];
  },
) {
  const globalFilters = options?.globalFilters;
  delete options?.globalFilters;

  const module = await Test.createTestingModule(metadata, options).compile();
  const app = module.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter(),
  );

  globalFilters?.forEach((filter) => {
    app.useGlobalFilters(filter);
  });

  await app.init();
  await app.getHttpAdapter().getInstance().ready();

  return {
    module,
    app,
    close: async () => {
      await app.close();
      await module.close();
    },
  };
}
