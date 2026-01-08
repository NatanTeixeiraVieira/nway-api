import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { EntityValidationErrorFilter } from '@/shared/infra/exception-filters/entity-validation-error/entity-validation-error.filter';
import {
  CloseTest,
  partialTestFastifyConfig,
} from '@/shared/infra/testing/partial-test-fastify-config';
import { Controller, Get, INestApplication } from '@nestjs/common';
import request from 'supertest';

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new EntityValidationError([
      'another error',
      {
        field1: ['field1 is required', 'error 2'],
      },
      {
        field2: ['field2 is required'],
      },
    ]);
  }
}

describe('EntityValidationErrorFilter Unit Tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new EntityValidationErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a EntityValidationError', () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(422)
      .expect({
        statusCode: 422,
        error: 'Unprocessable Entity',
        message: [
          'another error',
          'field1 is required',
          'error 2',
          'field2 is required',
        ],
      });
  });
});
