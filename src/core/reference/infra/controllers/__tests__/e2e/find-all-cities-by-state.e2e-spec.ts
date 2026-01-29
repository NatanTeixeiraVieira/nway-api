import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { getRepositories } from '@/shared/infra/database/typeorm/testing/config-typeorm-module-tests';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import { Repository } from 'typeorm';

describe('ReferenceController findAllCitiesByState e2e tests', () => {
  let app: NestFastifyApplication;
  let stateRepository: Repository<StateSchema>;
  let cityRepository: Repository<CitySchema>;

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;

    [stateRepository, cityRepository] = getRepositories(module, [
      StateSchema,
      CitySchema,
    ]);
  });

  afterEach(() => {
    stateRepository.deleteAll();
    cityRepository.deleteAll();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should find all cities by state id', async () => {
    const stateId = '550e8400-e29b-41d4-a716-446655440001';
    const state = await stateRepository.save({
      id: stateId,
      name: 'Acre',
      uf: 'AC',
    });
    const cities = [
      {
        id: '6189fa26-082c-48e6-bf05-05e80b8ee7d9',
        name: 'Acre',
        state: state,
      },
      {
        id: 'af736261-eca5-41f3-98a4-a02a4331094d',
        name: 'Acre',
        state: state,
      },
    ];

    await Promise.all(cities.map((city) => cityRepository.save(city)));

    const citiesResponse = cities.map(({ id, name }) => ({ id, name }));

    const response = await request(app.getHttpServer())
      .get(getBaseUrlTest('reference', `cities/state/${stateId}`))
      .send()
      .expect(200);

    expect(response.body).toStrictEqual({
      items: citiesResponse,
      meta: {
        totalItems: citiesResponse.length,
      },
    });
  });

  it('should return an empty array when there are not states', async () => {
    const response = await request(app.getHttpServer())
      .get(
        getBaseUrlTest(
          'reference',
          `cities/state/550e8400-e29b-41d4-a716-446655440001`,
        ),
      )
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
