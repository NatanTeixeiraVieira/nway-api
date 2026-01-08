import { ConflictError } from '@/shared/application/errors/conflict-error';
import { ConflictErrorFilter } from '@/shared/infra/exception-filters/conflict-error/conflict-error.filter';
import { partialTestFastifyConfig } from '@/shared/infra/testing/partial-test-fastify-config';
import { Controller, Get, HttpStatus, INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import request from 'supertest';

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new ConflictError('Conflict error in application');
  }
}

describe('ConflictErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let moduleTest: TestingModule;

  beforeAll(async () => {
    const { app, module } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new ConflictErrorFilter()] },
    );

    appTest = app;
    moduleTest = module;
  });

  afterAll(async () => {
    await moduleTest.close();
    await appTest.close();
  });

  it('should catch a ConflictError', async () => {
    return request(appTest.getHttpServer())
      .get('/stub')
      .expect(HttpStatus.CONFLICT)
      .expect({
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict Error',
        message: 'Conflict error in application',
      });
  });
});
