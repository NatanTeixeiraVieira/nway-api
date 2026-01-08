import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { EntityValidationErrorFilter } from '@/shared/infra/exception-filters/entity-validation-error/entity-validation-error.filter';
import { partialTestFastifyConfig } from '@/shared/infra/testing/partial-test-fastify-config';
import { Controller, Get, INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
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
  let moduleTest: TestingModule;

  beforeAll(async () => {
    const { app, module } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new EntityValidationErrorFilter()] },
    );

    appTest = app;
    moduleTest = module;
  });

  afterAll(async () => {
    await moduleTest.close();
    await appTest.close();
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
