import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { NotFoundErrorFilter } from '@/shared/infra/exception-filters/not-found-error/not-found-error.filter';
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
    throw new NotFoundError('Resource not found');
  }
}

describe('NotFoundErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new NotFoundErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a NotFoundError', () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Not Found Error',
        message: 'Resource not found',
      });
  });
});
