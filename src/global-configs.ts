import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { BadRequestErrorFilter } from '@/shared/infra/exception-filters/bad-request-error/bad-request-error.filter';
import { ConflictErrorFilter } from '@/shared/infra/exception-filters/conflict-error/conflict-error.filter';
import { EntityValidationErrorFilter } from '@/shared/infra/exception-filters/entity-validation-error/entity-validation-error.filter';
import { ForbiddenErrorFilter } from '@/shared/infra/exception-filters/forbidden-error/forbidden-error.filter';
import { GlobalErrorFilter } from '@/shared/infra/exception-filters/global-error/global-error.filter';
import { NotFoundErrorFilter } from '@/shared/infra/exception-filters/not-found-error/not-found-error.filter';
import { UnauthorizedErrorFilter } from '@/shared/infra/exception-filters/unauthorized-error/unauthorized-error.filter';
import { buildValidationExceptionFactory } from '@/shared/infra/exception-filters/validation-pipe-exception-factory';
import fastifyCookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export async function applyGlobalConfigs(
  app: NestFastifyApplication,
  envConfigService: EnvConfigService,
) {
  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Swagger configs
  if (envConfigService.getNodeEnv() === 'development') {
    const config = new DocumentBuilder()
      .setTitle('NWay')
      .setDescription('NWay')
      .setVersion('1.0.0')
      .addCookieAuth('auth')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  // Cors configs
  app.enableCors({
    origin: envConfigService.getOrigin(),
    methods: envConfigService.getAllowedMethods(),
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true,
  });

  // Cookies config
  await app.register(fastifyCookie, {
    secret: envConfigService.getCookiesSecret(),
  });

  // Global pipes config
  app.useGlobalPipes(
    new ValidationPipe({
      errorHttpStatusCode: 422,
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: buildValidationExceptionFactory(),
    }),
  );

  // Error filters configs
  app.useGlobalFilters(
    new GlobalErrorFilter(),
    new BadRequestErrorFilter(),
    new NotFoundErrorFilter(),
    new EntityValidationErrorFilter(),
    new ConflictErrorFilter(),
    new UnauthorizedErrorFilter(),
    new ForbiddenErrorFilter(),
  );

  await app.register(multipart, {
    limits: {
      fileSize: 600 * 1024 * 1024, // 600 MB
    },
  });
}
