import { GlobalErrorFilter } from '@/shared/infra/exception-filters/global-error/global-error.filter';
import { partialTestFastifyConfig } from '@/shared/infra/testing/partial-test-fastify-config';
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

  beforeAll(async () => {
    const { app, module } = await partialTestFastifyConfig(
      {
        controllers: [StubController],
      },
      { globalFilters: [new GlobalErrorFilter()] },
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
      .get('/stub-global')
      .expect(HttpStatus.INTERNAL_SERVER_ERROR)
      .expect({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
        message: 'Some error occurred',
      });
  });
});
