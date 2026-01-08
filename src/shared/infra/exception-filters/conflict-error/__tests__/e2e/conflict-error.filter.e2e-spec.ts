import { ConflictError } from '@/shared/application/errors/conflict-error';
import { ConflictErrorFilter } from '@/shared/infra/exception-filters/conflict-error/conflict-error.filter';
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
    throw new ConflictError('Conflict error in application');
  }
}

describe('ConflictErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new ConflictErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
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
