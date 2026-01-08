import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { BadRequestErrorFilter } from '@/shared/infra/exception-filters/bad-request-error/bad-request-error.filter';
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
    throw new BadRequestError('Bad request error in data');
  }
}

describe('BadRequestErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new BadRequestErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a BadRequestError', () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request Error',
        message: 'Bad request error in data',
      });
  });
});
