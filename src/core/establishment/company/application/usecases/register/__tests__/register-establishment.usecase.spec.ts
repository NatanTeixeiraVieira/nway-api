import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentOutputMapper } from '@/core/establishment/company/application/outputs/establishment.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { CityQuery } from '@/shared/application/queries/city.query';
import { PlanQuery } from '@/shared/application/queries/plan.query';
import { CnpjService } from '@/shared/application/services/cnpj.service';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { City } from '@/shared/domain/entities/city.entity';
import { Plan } from '@/shared/domain/entities/plan.entity';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';
import { RegisterEstablishmentUseCase } from '../register-establishment.usecase';

describe('RegisterEstablishmentUseCase unit tests', () => {
  let sut: RegisterEstablishmentUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentQuery: jest.Mocked<EstablishmentQuery>;
  let planQuery: jest.Mocked<PlanQuery>;
  let cityQuery: jest.Mocked<CityQuery>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let postalCodeService: jest.Mocked<PostalCodeService>;
  let establishmentOutputMapper: jest.Mocked<EstablishmentOutputMapper>;
  let cnpjService: jest.Mocked<CnpjService>;
  let registerCollaboratorService: jest.Mocked<RegisterCollaboratorService>;

  const createInput = () => ({
    postalCode: '01310100',
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    streetNumber: '1000',
    complement: null,
    responsibleName: 'João Silva',
    responsibleCpf: '12345678909',
    responsiblePhoneNumber: '5511999887766',
    cnpj: '11222333000181',
    establishmentName: 'Meu Estabelecimento',
    establishmentPhoneNumber: '5511987654321',
    slug: 'meu-estabelecimento',
    email: 'joao@example.com',
    password: 'senha123',
  });

  beforeEach(() => {
    jest.clearAllMocks();
    uow = {
      start: jest.fn(),
      commit: jest.fn(),
      rollback: jest.fn(),
      getTransaction: jest.fn(),
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      addRootEntities: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentQuery = {
      isEmailVerified: jest.fn(),
      cnpjExists: jest.fn().mockResolvedValue(false),
      slugExists: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<EstablishmentQuery>;

    planQuery = {
      findFirst: jest.fn().mockResolvedValue(
        new Plan({
          name: 'Plano Básico',
          price: 99.9,
        }),
      ),
      findPrice: jest.fn(),
    } as unknown as jest.Mocked<PlanQuery>;

    cityQuery = {
      findByName: jest.fn().mockResolvedValue(
        new City({
          name: 'São Paulo',
          stateId: new Id(),
        }),
      ),
    } as unknown as jest.Mocked<CityQuery>;

    establishmentRepository = {
      create: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    postalCodeService = {
      findInfosByPostalCode: jest.fn().mockResolvedValue({
        postalCode: '01310100',
        uf: 'SP',
        state: 'São Paulo',
        city: 'São Paulo',
        neighborhood: 'Centro',
        street: 'Avenida Paulista',
        location: {
          coordinates: {
            longitude: '-46.6333',
            latitude: '-23.5505',
          },
        },
      }),
    };

    establishmentOutputMapper = {
      toOutput: jest.fn((establishment) => establishment.toJSON()),
    };

    cnpjService = {
      findInfosByCnpj: jest.fn().mockResolvedValue({
        legalName: 'Minha Razão Social LTDA',
      }),
    };

    registerCollaboratorService = {
      register: jest.fn(),
    } as unknown as jest.Mocked<RegisterCollaboratorService>;

    sut = new RegisterEstablishmentUseCase(
      uow,
      establishmentQuery,
      planQuery,
      cityQuery,
      establishmentRepository,
      postalCodeService,
      establishmentOutputMapper,
      cnpjService,
      registerCollaboratorService,
    );
  });

  describe('execute', () => {
    it('should register an establishment successfully', async () => {
      const input = createInput();
      const establishment = EstablishmentDataBuilder();

      jest.spyOn(Establishment, 'register').mockReturnValue(establishment);
      jest.spyOn(establishment, 'hasErrors').mockReturnValue(false);

      const result = await sut.execute(input);

      expect(establishmentQuery.cnpjExists).toHaveBeenCalledWith(input.cnpj);
      expect(establishmentQuery.cnpjExists).toHaveBeenCalledTimes(1);
      expect(establishmentQuery.slugExists).toHaveBeenCalledWith(input.slug);
      expect(establishmentQuery.slugExists).toHaveBeenCalledTimes(1);
      expect(cnpjService.findInfosByCnpj).toHaveBeenCalledWith(input.cnpj);
      expect(cnpjService.findInfosByCnpj).toHaveBeenCalledTimes(1);
      expect(registerCollaboratorService.register).toHaveBeenCalledTimes(1);
      expect(registerCollaboratorService.register).toHaveBeenCalledWith({
        email: input.email,
        establishmentId: establishment.id,
        name: input.responsibleName,
        password: input.password,
      });

      expect(Establishment.register).toHaveBeenCalledTimes(1);
      expect(uow.do).toHaveBeenCalledTimes(1);
      expect(establishmentRepository.create).toHaveBeenCalledWith(
        establishment,
      );
      expect(establishmentOutputMapper.toOutput).toHaveBeenCalledWith(
        establishment,
      );
      expect(establishmentOutputMapper.toOutput).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });

    it('should throw ConflictError when CNPJ already exists', async () => {
      const input = createInput();
      establishmentQuery.cnpjExists.mockResolvedValue(true);

      await expect(sut.execute(input)).rejects.toThrow(
        new ConflictError(EstablishmentErrorCodeApp.CNPJ_ALREADY_EXISTS),
      );

      expect(establishmentQuery.cnpjExists).toHaveBeenCalledWith(input.cnpj);
      expect(establishmentQuery.cnpjExists).toHaveBeenCalledTimes(1);
      expect(cnpjService.findInfosByCnpj).not.toHaveBeenCalled();
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictError when slug already exists', async () => {
      const input = createInput();
      establishmentQuery.slugExists.mockResolvedValue(true);

      await expect(sut.execute(input)).rejects.toThrow(
        new ConflictError(EstablishmentErrorCodeApp.SLUG_ALREADY_EXISTS),
      );

      expect(establishmentQuery.slugExists).toHaveBeenCalledWith(input.slug);
      expect(establishmentQuery.slugExists).toHaveBeenCalledTimes(1);
      expect(cnpjService.findInfosByCnpj).not.toHaveBeenCalled();
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError when CNPJ is not found', async () => {
      const input = createInput();
      cnpjService.findInfosByCnpj.mockResolvedValue(null);

      await expect(sut.execute(input)).rejects.toThrow(
        new NotFoundError(EstablishmentErrorCodeApp.CNPJ_NOT_FOUND),
      );

      expect(cnpjService.findInfosByCnpj).toHaveBeenCalledWith(input.cnpj);
      expect(cnpjService.findInfosByCnpj).toHaveBeenCalledTimes(1);
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError when postal code is not found', async () => {
      const input = createInput();
      postalCodeService.findInfosByPostalCode.mockResolvedValue(null);

      await expect(sut.execute(input)).rejects.toThrow(
        new NotFoundError(EstablishmentErrorCodeApp.POSTAL_CODE_NOT_FOUND),
      );

      expect(postalCodeService.findInfosByPostalCode).toHaveBeenCalledWith(
        input.postalCode,
      );
      expect(postalCodeService.findInfosByPostalCode).toHaveBeenCalledTimes(1);
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError when city is not found', async () => {
      const input = createInput();
      cityQuery.findByName.mockResolvedValue(null);

      await expect(sut.execute(input)).rejects.toThrow(
        new NotFoundError(ErrorCodeApp.CITY_NOT_FOUND),
      );

      expect(cityQuery.findByName).toHaveBeenCalledTimes(1);
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });

    it('should throw EntityValidationError when establishment has validation errors', async () => {
      const input = createInput();
      const establishment = EstablishmentDataBuilder();

      jest.spyOn(Establishment, 'register').mockReturnValue(establishment);
      jest.spyOn(establishment, 'hasErrors').mockReturnValue(true);
      jest
        .spyOn(establishment.notification, 'toJSON')
        .mockReturnValue([{ name: ['Invalid name'] }]);

      await expect(sut.execute(input)).rejects.toThrow(EntityValidationError);

      expect(establishment.hasErrors).toHaveBeenCalledTimes(1);
      expect(uow.do).not.toHaveBeenCalled();
      expect(establishmentRepository.create).not.toHaveBeenCalled();
    });
  });
});
