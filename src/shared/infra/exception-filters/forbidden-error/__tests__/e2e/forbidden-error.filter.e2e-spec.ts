import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { ForbiddenErrorFilter } from '@/shared/infra/exception-filters/forbidden-error/forbidden-error.filter';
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
    throw new ForbiddenError('Forbidden error in application');
  }
}

describe('ForbiddenErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new ForbiddenErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a ForbiddenError', async () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(HttpStatus.FORBIDDEN)
      .expect({
        statusCode: HttpStatus.FORBIDDEN,
        error: 'Forbidden Error',
        message: 'Forbidden error in application',
      });
  });
});
