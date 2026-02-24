import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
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
import request from 'supertest';

@Controller('stub-global')
class StubController {
  @Get('http-exception')
  httpException() {
    throw new InternalServerErrorException('Some error occurred');
  }

  @Get('unknown')
  unknown() {
    // simulate an unexpected error that is *not* an HttpException
    throw new Error('unexpected failure');
  }
}

describe('GlobalErrorFilter e2e tests', () => {
  let appTest: INestApplication;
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

  it('should forward HttpException responses unchanged', () => {
    return request(appTest.getHttpServer())
      .get('/stub-global/http-exception')
      .expect(HttpStatus.INTERNAL_SERVER_ERROR)
      .expect({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
        message: 'Some error occurred',
      });
  });

  it('should translate non-Http errors to a generic internal server error', () => {
    return request(appTest.getHttpServer())
      .get('/stub-global/unknown')
      .expect(HttpStatus.INTERNAL_SERVER_ERROR)
      .expect({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
        message: ErrorCodeApp.INTERNAL_SERVER_ERROR,
      });
  });
});
