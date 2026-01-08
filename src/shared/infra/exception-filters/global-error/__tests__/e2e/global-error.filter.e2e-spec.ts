import { GlobalErrorFilter } from '@/shared/infra/exception-filters/global-error/global-error.filter';
import {
  CloseTest,
  partialTestFastifyConfig,
} from '@/shared/infra/testing/partial-test-fastify-config';
import {
  Controller,
  Get,
  HttpStatus,
  INestApplication,
  InternalServerErrorException,
} from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import request from 'supertest';

@Controller('stub-global')
class StubController {
  @Get()
  index() {
    throw new InternalServerErrorException('Some error occurred');
  }
}

describe('GlobalErrorFilter e2e tests', () => {
  let appTest: INestApplication;
  let moduleTest: TestingModule;
  let closeTest: CloseTest;

  beforeAll(async () => {
    const { app, close } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new GlobalErrorFilter()] },
    );

    appTest = app;
    closeTest = close;
  });

  afterAll(async () => {
    await closeTest();
  });

  it('should catch a BadRequestError', () => {
    return request(appTest.getHttpServer())
      .get('/stub-global')
      .expect(HttpStatus.INTERNAL_SERVER_ERROR)
      .expect({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
        message: 'Some error occurred',
      });
  });
});
