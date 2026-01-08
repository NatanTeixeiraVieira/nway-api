import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { BadRequestErrorFilter } from '@/shared/infra/exception-filters/bad-request-error/bad-request-error.filter';
import { partialTestFastifyConfig } from '@/shared/infra/testing/partial-test-fastify-config';
import { Controller, Get, HttpStatus, INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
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
  let moduleTest: TestingModule;

  beforeAll(async () => {
    const { app, module } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new BadRequestErrorFilter()] },
    );

    appTest = app;
    moduleTest = module;
  });

  afterAll(async () => {
    await moduleTest.close();
    await appTest.close();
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
