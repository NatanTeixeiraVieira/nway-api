import { applyGlobalConfigs } from '@/global-configs';
import { Providers } from '@/shared/application/constants/providers';
import { SocketIoAdapter } from '@/shared/infra/websockets/socket-io.adapter';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import {
  initializeTransactionalContext,
  StorageDriver,
} from 'typeorm-transactional';
import { AppModule } from './app.module';

async function bootstrap() {
  // Config transactions
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    { rawBody: true },
  );

  const envConfigService = app.get(Providers.ENV_CONFIG_SERVICE);

  app.useWebSocketAdapter(new SocketIoAdapter(app, envConfigService));

  await applyGlobalConfigs(app, envConfigService);

  await app.listen(envConfigService.getPort());
}

bootstrap();
