import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UnauthorizedErrorFilter } from '@/shared/infra/exception-filters/unauthorized-error/unauthorized-error.filter';
import {
  CloseTest,
  partialTestFastifyConfig,
} from '@/shared/infra/testing/partial-test-fastify-config';
import { Controller, Get, HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new UnauthorizedError('Unauthorized error in application');
  }
}

describe('UnauthorizedErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new UnauthorizedErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a UnauthorizedError', async () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(HttpStatus.UNAUTHORIZED)
      .expect({
        statusCode: HttpStatus.UNAUTHORIZED,
        error: 'Unauthorized Error',
        message: 'Unauthorized error in application',
      });
  });
});
