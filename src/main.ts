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
    // Exactly one trusted hop: the nginx container, which sets X-Forwarded-For
    // to the real client IP. The per-IP rate limiter depends on this.
    new FastifyAdapter({ trustProxy: 1 }),
    { rawBody: true },
  );

  const envConfigService = app.get(Providers.ENV_CONFIG_SERVICE);

  app.useWebSocketAdapter(new SocketIoAdapter(app, envConfigService));

  await applyGlobalConfigs(app, envConfigService);

  await app.listen(envConfigService.getPort(), '0.0.0.0');
}

bootstrap();
