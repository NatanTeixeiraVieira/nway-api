import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';

describe('ReferenceController findInfosByPostalCode e2e tests', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    const { fastifyApp } = await appFastifyConfigTest();
    app = fastifyApp;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should find infos by postal code', async () => {
    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'postalcode/89167506'))
      .send()
      .expect(200);

    expect(response.body).toStrictEqual({
      street: 'Rua Lisboa',
      neighborhood: 'Laranjeiras',
      city: 'Rio do Sul',
      state: 'Santa Catarina',
    });
  });

  it('should throw error with status code 404 when postal code is not found', async () => {
    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'postalcode/12345678'))
      .send()
      .expect(404);

    expect(response.statusCode).toBe(404);
    expect(response.body).toStrictEqual({
      statusCode: 404,
      error: 'Not Found Error',
      message: ReferenceErrorCodeApp.POSTAL_CODE_NOT_FOUND,
    });
  });
});
