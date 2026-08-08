import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { CollaboratorSchemaDataBuilder } from '@/core/establishment/collaborator/infra/testing/helpers/collaborator-schema-data-builder';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { RegisterEstablishmentDto } from '@/core/establishment/company/infra/dtos/register-establishment.dto';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleDataBuilder } from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { Providers } from '@/shared/application/constants/providers';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { HttpService } from '@/shared/application/services/http.service';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { getRepositories } from '@/shared/infra/database/typeorm/testing/config-typeorm-module-tests';
import { PlanSchemaDataBuilder } from '@/shared/infra/database/typeorm/testing/schemas-data-builder';
import { CnpjReceitawsService } from '@/shared/infra/services/cnpj/receitaws/cnpj-receitaws.service';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { faker } from '@faker-js/faker/.';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import { Repository } from 'typeorm';

describe('EstablishmentController registerEstablishment e2e tests', () => {
  let app: NestFastifyApplication;
  let body: RegisterEstablishmentDto;
  let stateRepository: Repository<StateSchema>;
  let cityRepository: Repository<CitySchema>;
  let fontRepository: Repository<FontSchema>;
  let roleRepository: Repository<RoleSchema>;
  let establishmentRepository: Repository<EstablishmentSchema>;
  let collaboratorRepository: Repository<CollaboratorSchema>;
  let planRepository: Repository<PlanSchema>;
  let httpService: HttpService;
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
    await httpService.delete('http://localhost:8025/api/v1/messages');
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
    httpService = module.get(Providers.HTTP_SERVICE);
    authService = module.get(Providers.AUTH_SERVICE_ESTABLISHMENT);
  });

  beforeEach(async () => {
    body = {
      postalCode: '57046018',
      neighborhood: faker.location.streetAddress().slice(0, 80),
      street: faker.location.street().slice(0, 120),
      streetNumber: faker.string.numeric({ length: { min: 1, max: 10 } }),
      complement: faker.datatype.boolean()
        ? faker.location.secondaryAddress().slice(0, 150)
        : undefined,
      responsibleName: faker.person.fullName().slice(0, 80),
      responsibleCpf: '65567683081',
      responsiblePhoneNumber: '55'.concat(
        faker.string.numeric({
          length: { min: 10, max: 11 },
        }),
      ),
      cnpj: '25368967000151',
      establishmentName: faker.company.name().slice(0, 150),
      establishmentPhoneNumber: '55'.concat(
        faker.string.numeric({
          length: { min: 10, max: 11 },
        }),
      ),
      slug: faker.helpers
        .slugify(faker.company.name().toLowerCase())
        .slice(0, 150),
      email: faker.internet.email().slice(0, 255).toLowerCase(),
      password: faker.internet.password({ length: 12 }),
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

  it('should register an establishment', async () => {
    const response = await request(app.getHttpServer())
      .post(getBaseUrlTest('establishment', `register`))
      .send(body)
      .expect(201);

    expect(response.body).toStrictEqual({
      id: expect.any(String),
    });

    const savedEstablishment = await establishmentRepository.findOne({
      where: { cnpj: body.cnpj },
      relations: ['city', 'theme', 'theme.font'],
    });

    expect(savedEstablishment).toBeDefined();
    expect(savedEstablishment!.name).toBe(body.establishmentName);
    expect(savedEstablishment!.cnpj).toBe(body.cnpj);
    expect(savedEstablishment!.slug).toBe(new Slug(body.slug).value);
    expect(savedEstablishment!.postalCode).toBe(body.postalCode);
    expect(savedEstablishment!.neighborhood).toBe(body.neighborhood);
    expect(savedEstablishment!.street).toBe(body.street);
    expect(savedEstablishment!.streetNumber).toBe(body.streetNumber);
    if (body.complement) {
      expect(savedEstablishment!.complement).toBe(body.complement);
    } else {
      expect(savedEstablishment!.complement).toBeNull();
    }

    expect(savedEstablishment!.responsibleName).toBe(body.responsibleName);
    expect(savedEstablishment!.responsibleCpf).toBe(body.responsibleCpf);
    expect(savedEstablishment!.responsiblePhoneNumber).toBe(
      body.responsiblePhoneNumber,
    );

    expect(savedEstablishment!.establishmentPhoneNumber).toBe(
      body.establishmentPhoneNumber,
    );

    expect(savedEstablishment!.payerName).toBeNull();
    expect(savedEstablishment!.payerEmail).toBeNull();
    expect(savedEstablishment!.nextDueDate).toBeNull();
    expect(savedEstablishment!.logoImagePath).toBeNull();
    expect(savedEstablishment!.description).toBeNull();
    expect(savedEstablishment!.showRelatedProducts).toBe(false);
    expect(savedEstablishment!.active).toBeFalsy();

    expect(typeof savedEstablishment!.longitude).toBe('number');
    expect(typeof savedEstablishment!.latitude).toBe('number');
    expect(Number.isFinite(savedEstablishment!.longitude)).toBe(true);
    expect(Number.isFinite(savedEstablishment!.latitude)).toBe(true);
    expect(savedEstablishment!.legalName).toEqual(expect.any(String));

    expect(savedEstablishment!.createdAt).toBeDefined();
    expect(savedEstablishment!.updatedAt).toBeDefined();

    const maceio = await cityRepository.findOne({ where: { name: 'Maceió' } });
    expect(maceio).toBeDefined();
    expect(savedEstablishment!.city.id).toBe(maceio!.id);

    expect(savedEstablishment!.theme).toBeDefined();
    expect(savedEstablishment!.theme.baseFontSize).toBeGreaterThan(0);
    expect(savedEstablishment!.theme.font).toBeDefined();
    expect(savedEstablishment!.theme.font.name).toBe('Inter');

    const savedCollaborator = await collaboratorRepository.findOne({
      where: { email: body.email },
      relations: ['role', 'establishment'],
    });

    expect(savedCollaborator).toBeDefined();
    expect(savedCollaborator!.name).toBe(body.responsibleName);
    expect(savedCollaborator!.email).toBe(body.email);
    expect(savedCollaborator!.establishment.id).toBe(savedEstablishment!.id);
    expect(savedCollaborator!.role.name).toBe(RoleAdminName);
    expect(savedCollaborator!.active).toBeFalsy();
    expect(savedCollaborator!.emailVerified).toBeNull();
    expect(savedCollaborator!.verifyEmailCode).toEqual(expect.any(String));
    expect(savedCollaborator!.verifyEmailCode!.length).toBeGreaterThanOrEqual(
      4,
    );
    expect(savedCollaborator!.createdAt).toBeDefined();
    expect(savedCollaborator!.updatedAt).toBeDefined();

    const messagesResponse = await httpService.get<any[]>(
      'http://localhost:8025/api/v1/messages',
    );
    const messages = messagesResponse.data;

    expect(messages.length).toBeGreaterThan(0);
    const email = messages[0];

    expect(email.Content.Headers.To).toStrictEqual([body.email]);

    expect(email.Content.Headers.Subject[0]).toContain(
      'Ative o cadastro do estabelecimento no Nextway',
    );

    expect(typeof email.Content.Body).toBe('string');
  });

  describe('error cases', () => {
    it('should return 409 when cnpj already exists', async () => {
      const plan = await planRepository.find();
      const schema = EstablishmentTypeOrmRepositoryMapper.toSchema(
        EstablishmentDataBuilder({ cnpj: new Cnpj(body.cnpj), active: true }),
        fontId,
      );
      schema.city.id = '6189fa26-082c-48e6-bf05-05e80b8ee7d9';
      schema.plan.id = plan?.[0]?.id!;

      await establishmentRepository.save(schema);

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(body)
        .expect(409);

      expect(response.body).toEqual({
        statusCode: 409,
        error: 'Conflict Error',
        message: EstablishmentErrorCodeApp.CNPJ_ALREADY_EXISTS,
      });
    });

    it('should return 409 when slug already exists', async () => {
      const plan = await planRepository.find();
      const schema = EstablishmentTypeOrmRepositoryMapper.toSchema(
        EstablishmentDataBuilder({ slug: new Slug(body.slug), active: true }),
        fontId,
      );
      schema.city.id = '6189fa26-082c-48e6-bf05-05e80b8ee7d9';
      schema.plan.id = plan?.[0]?.id!;

      await establishmentRepository.save(schema);

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(body);
      // .expect(409);

      console.log('🚀 ~ response.body:', response.body);
      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        EstablishmentErrorCodeApp.SLUG_ALREADY_EXISTS,
      );
    });

    it('should return 404 when cnpj service returns nothing', async () => {
      const invalidBody = { ...body, cnpj: '00000000000000' };

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(invalidBody)
        .expect(404);

      expect(response.body.message).toBe(
        EstablishmentErrorCodeApp.CNPJ_NOT_FOUND,
      );
    });

    it('should return 404 when postal code service returns nothing', async () => {
      // It is mocked to throw too many requests in cnpj service
      jest
        .spyOn(CnpjReceitawsService.prototype, 'findInfosByCnpj')
        .mockResolvedValue({ legalName: 'test' });
      const invalidBody = { ...body, postalCode: '00000000' };

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(invalidBody)
        .expect(404);

      expect(response.body.message).toBe(
        EstablishmentErrorCodeApp.POSTAL_CODE_NOT_FOUND,
      );
    });

    it('should return 404 when city is not found', async () => {
      // It is mocked to throw too many requests in cnpj service
      jest
        .spyOn(CnpjReceitawsService.prototype, 'findInfosByCnpj')
        .mockResolvedValue({ legalName: 'test' });

      cityRepository.deleteAll();

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(body)
        .expect(404);

      expect(response.body.message).toBe(ErrorCodeApp.CITY_NOT_FOUND);
    });

    it('should return 409 when collaborator email is found', async () => {
      // It is mocked to throw too many requests in cnpj service
      jest
        .spyOn(CnpjReceitawsService.prototype, 'findInfosByCnpj')
        .mockResolvedValue({ legalName: 'test' });

      const plan = await planRepository.find();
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
        createdBy: null,
        updatedBy: null,
      });

      await collaboratorRepository.save(collaborator);

      const response = await request(app.getHttpServer())
        .post(getBaseUrlTest('establishment', `register`))
        .send(body)
        .expect(409);

      expect(response.body.message).toBe(
        CollaboratorErrorCode.EMAIL_ALREADY_IN_USE,
      );
    });
  });
});
