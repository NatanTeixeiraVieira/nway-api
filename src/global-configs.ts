import { PRODUCT_IMAGE_MAX_SIZE } from '@/core/product-catalog/product/domain/vos/image.vo';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { BadRequestErrorFilter } from '@/shared/infra/exception-filters/bad-request-error/bad-request-error.filter';
import { ConflictErrorFilter } from '@/shared/infra/exception-filters/conflict-error/conflict-error.filter';
import { EntityValidationErrorFilter } from '@/shared/infra/exception-filters/entity-validation-error/entity-validation-error.filter';
import { ForbiddenErrorFilter } from '@/shared/infra/exception-filters/forbidden-error/forbidden-error.filter';
import { GlobalErrorFilter } from '@/shared/infra/exception-filters/global-error/global-error.filter';
import { NotFoundErrorFilter } from '@/shared/infra/exception-filters/not-found-error/not-found-error.filter';
import { ServiceUnavailableErrorFilter } from '@/shared/infra/exception-filters/service-unavailable-error/service-unavailable-error.filter';
import { UnauthorizedErrorFilter } from '@/shared/infra/exception-filters/unauthorized-error/unauthorized-error.filter';
import { buildValidationExceptionFactory } from '@/shared/infra/exception-filters/validation-pipe-exception-factory';
import fastifyCookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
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

  // Security headers. This process serves JSON to a separate frontend origin,
  // so what earns its keep here is the transport and sniffing protection
  // (HSTS, nosniff, no referrer leakage). CSP is off: the only HTML this
  // process ever serves is the development-only Swagger UI, whose inline
  // scripts a default policy would break — the Next app sets its own CSP for
  // the pages users actually load. CORP is widened to cross-origin because
  // the frontend runs on a different origin.
  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts:
      envConfigService.getNodeEnv() === 'development'
        ? false
        : { maxAge: 31536000, includeSubDomains: true, preload: true },
  });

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
    new ServiceUnavailableErrorFilter(),
  );

  // Every part is buffered in full by ParseMultipartInterceptor, so these
  // limits are the only thing standing between one request and the heap.
  // They mirror the rules the domain already enforces (ProductImage caps a
  // single image at PRODUCT_IMAGE_MAX_SIZE, and a product at 8 images), with
  // headroom for the logo/favicon pair, so an upload that would be rejected
  // later is now refused before it is read.
  await app.register(multipart, {
    limits: {
      fileSize: PRODUCT_IMAGE_MAX_SIZE,
      files: 10,
      fields: 20,
      parts: 40,
    },
  });
}
