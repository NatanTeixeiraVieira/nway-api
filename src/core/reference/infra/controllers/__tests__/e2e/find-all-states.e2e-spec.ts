import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { getRepositories } from '@/shared/infra/database/typeorm/testing/config-typeorm-module-tests';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import { Repository } from 'typeorm';

describe('ReferenceController findInfosByPostalCode e2e tests', () => {
  let app: NestFastifyApplication;
  let stateRepository: Repository<StateSchema>;

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;

    [stateRepository] = getRepositories(module, [StateSchema]);
  });

  beforeEach(() => {
    stateRepository.deleteAll();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should find all states', async () => {
    await stateRepository.save({
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Acre',
      uf: 'AC',
    });

    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'states'))
      .send()
      .expect(200);

    expect(response.body).toStrictEqual({
      items: [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Acre',
          uf: 'AC',
        },
      ],
      meta: {
        totalItems: 1,
      },
    });
  });

  it('should return an empty array when there are not states', async () => {
    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', 'states'))
      .send()
      .expect(200);

    expect(response.body).toStrictEqual({
      items: [],
      meta: {
        totalItems: 0,
      },
    });
  });
});
