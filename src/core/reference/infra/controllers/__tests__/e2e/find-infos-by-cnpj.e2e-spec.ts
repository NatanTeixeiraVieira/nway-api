import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import { Providers } from '@/shared/application/constants/providers';
import { HttpService } from '@/shared/application/services/http.service';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';

describe('ReferenceController findInfosByCnpj e2e tests', () => {
  let app: NestFastifyApplication;
  let httpService: HttpService;

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;
    httpService = module.get<HttpService>(Providers.HTTP_SERVICE);

    jest.spyOn(httpService, 'get').mockResolvedValue({
      data: {
        nome: 'TEST NAME',
        status: 'SUCCESS',
      },
    } as any);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should find infos by postal code', async () => {
    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'cnpj/19964315000187'))
      .send()
      .expect(200);

    expect(response.body).toStrictEqual({
      legalName: 'TEST NAME',
    });
  });

  it('should throw error with status code 404 when postal code is not found', async () => {
    jest.spyOn(httpService, 'get').mockResolvedValue({
      data: {
        status: 'ERROR',
      },
    } as any);

    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'cnpj/12345678000123'))
      .send()
      .expect(404);

    expect(response.statusCode).toBe(404);
    expect(response.body).toStrictEqual({
      statusCode: 404,
      error: 'Not Found Error',
      message: ReferenceErrorCodeApp.CNPJ_NOT_FOUND,
    });
  });
});
