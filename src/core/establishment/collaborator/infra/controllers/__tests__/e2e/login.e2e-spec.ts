import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { CollaboratorLoginDto } from '@/core/establishment/collaborator/infra/dtos/login.dto';
import { CollaboratorSchemaDataBuilder } from '@/core/establishment/collaborator/infra/testing/helpers/collaborator-schema-data-builder';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleDataBuilder } from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { getRepositories } from '@/shared/infra/database/typeorm/testing/config-typeorm-module-tests';
import { PlanSchemaDataBuilder } from '@/shared/infra/database/typeorm/testing/schemas-data-builder';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import { Repository } from 'typeorm';

describe('CollaboratorController login e2e tests', () => {
  let app: NestFastifyApplication;
  let body: CollaboratorLoginDto;
  let stateRepository: Repository<StateSchema>;
  let cityRepository: Repository<CitySchema>;
  let fontRepository: Repository<FontSchema>;
  let roleRepository: Repository<RoleSchema>;
  let establishmentRepository: Repository<EstablishmentSchema>;
  let collaboratorRepository: Repository<CollaboratorSchema>;
  let planRepository: Repository<PlanSchema>;
  let envConfigService: EnvConfigService;
  let authService: AuthService;
  const fontId = new Id().value;
  const roleId = new Id().value;

  async function clearData() {
    await collaboratorRepository.deleteAll();
    await establishmentRepository.deleteAll();
    await cityRepository.deleteAll();
    await stateRepository.deleteAll();
    await fontRepository.deleteAll();
    await roleRepository.deleteAll();
    await planRepository.deleteAll();
    try {
      await authService.deleteAuthUser(body.email);
    } catch (error) {
      console.log('clearData ~ error:', error);
    }
  }

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;
    [
      stateRepository,
      cityRepository,
      fontRepository,
      roleRepository,
      establishmentRepository,
      collaboratorRepository,
      planRepository,
    ] = getRepositories(module, [
      StateSchema,
      CitySchema,
      FontSchema,
      RoleSchema,
      EstablishmentSchema,
      CollaboratorSchema,
      PlanSchema,
    ]);

    authService = module.get(Providers.AUTH_SERVICE_ESTABLISHMENT);
    envConfigService = module.get(Providers.ENV_CONFIG_SERVICE);
  });

  beforeEach(async () => {
    body = {
      email: 'test@email.com',
      password: '12345678',
    };

    await clearData();

    const stateId = '550e8400-e29b-41d4-a716-446655440001';
    const state = await stateRepository.save({
      id: stateId,
      name: 'Alagoas',
      uf: 'AL',
    });
    const cities = [
      {
        id: '6189fa26-082c-48e6-bf05-05e80b8ee7d9',
        name: 'Maceió',
        state: state,
      },
      {
        id: 'af736261-eca5-41f3-98a4-a02a4331094d',
        name: 'Acre',
        state: state,
      },
    ];

    await Promise.all([
      ...cities.map((city) => cityRepository.save(city)),
      fontRepository.save({ id: fontId, name: 'Inter' }),
      roleRepository.save({
        ...RoleDataBuilder({ name: RoleAdminName }).toJSON(),
        id: roleId,
      }),
      planRepository.save(PlanSchemaDataBuilder()),
    ]);
  });

  afterAll(async () => {
    await clearData();
    await app.close();
  });

  it('should log in the collaborator', async () => {
    const plan = await planRepository.find();
    await authService.createAuthUser({
      email: body.email,
      emailVerified: true,
      enabled: true,
      password: body.password,
    });
    const schema = EstablishmentTypeOrmRepositoryMapper.toSchema(
      EstablishmentDataBuilder({ active: true }),
      fontId,
    );
    schema.city.id = '6189fa26-082c-48e6-bf05-05e80b8ee7d9';
    schema.plan.id = plan?.[0]?.id!;

    await establishmentRepository.save(schema);

    const collaborator = CollaboratorSchemaDataBuilder({
      email: body.email,
      establishment: EstablishmentSchema.from({ id: schema.id }),
      role: RoleSchema.from({ id: roleId }),
      active: true,
      emailVerified: new Date(),
      createdBy: null,
      updatedBy: null,
      verifyEmailCode: null,
    });

    await collaboratorRepository.save(collaborator);

    const response = await request(app.getHttpServer())
      .post(getBaseUrlTest('collaborator', `login`))
      .send(body)
      .expect(200);

    expect(response.headers['set-cookie'][0]).toContain(
      `${CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN}=`,
    );
    expect(response.headers['set-cookie'][0]).toContain(
      `Max-Age=${envConfigService.getEstablishmentRefreshTokenExpiresIn()}`,
    );
    expect(response.headers['set-cookie'][0]).toContain(`HttpOnly;`);
    expect(response.headers['set-cookie'][0]).toContain(`SameSite=Strict`);

    expect(response.headers['set-cookie'][1]).toContain(
      `${CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN}=`,
    );
    expect(response.headers['set-cookie'][1]).toContain(
      `Max-Age=${envConfigService.getEstablishmentAccessTokenExpiresIn()}`,
    );
    expect(response.headers['set-cookie'][1]).toContain(`HttpOnly;`);
    expect(response.headers['set-cookie'][1]).toContain(`SameSite=Strict`);
  });

  it('should throw error when collaborator is not found', async () => {
    await request(app.getHttpServer())
      .post(getBaseUrlTest('collaborator', `login`))
      .send(body)
      .expect(401);
  });
});
