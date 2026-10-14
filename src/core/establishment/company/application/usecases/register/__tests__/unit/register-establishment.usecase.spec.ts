import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentOutputMapper } from '@/core/establishment/company/application/outputs/establishment.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { CityQuery } from '@/shared/application/queries/city.query';
import { PlanQuery } from '@/shared/application/queries/plan.query';
import { CnpjService } from '@/shared/application/services/cnpj.service';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { City } from '@/shared/domain/entities/city.entity';
import { Plan } from '@/shared/domain/entities/plan.entity';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('RegisterEstablishmentUseCase unit tests', () => {
  let sut: RegisterEstablishmentUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentQuery: jest.Mocked<EstablishmentQuery>;
  let planQuery: jest.Mocked<PlanQuery>;
  let cityQuery: jest.Mocked<CityQuery>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let postalCodeService: jest.Mocked<PostalCodeService>;
  let establishmentOutputMapper: { toOutput: jest.Mock };
  let cnpjService: jest.Mocked<CnpjService>;
  let registerCollaboratorService: jest.Mocked<RegisterCollaboratorService>;
  let statusRepository: jest.Mocked<StatusRepository>;

  const validInput = () => ({
    postalCode: '01310100',
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    streetNumber: '1000',
    complement: null,
    responsibleName: 'John Doe',
    responsibleCpf: '12345678909',
    responsiblePhoneNumber: '5511987654321',
    cnpj: '11222333000181',
    establishmentName: 'My Establishment',
    establishmentPhoneNumber: '5511987654321',
    slug: 'my-establishment',
    email: 'owner@example.com',
    password: 'S3cret!',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentQuery = {
      cnpjExists: jest.fn().mockResolvedValue(false),
      slugExists: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<EstablishmentQuery>;

    planQuery = {
      findFirst: jest
        .fn()
        .mockResolvedValue(new Plan({ name: 'Basic', price: 99 })),
      findPrice: jest.fn(),
    } as unknown as jest.Mocked<PlanQuery>;

    cityQuery = {
      findByNameAndUf: jest
        .fn()
        .mockResolvedValue(
          new City({ name: 'São Paulo', stateId: Id.ensure() }),
        ),
      findAllByStateId: jest.fn(),
    } as unknown as jest.Mocked<CityQuery>;

    establishmentRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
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
          coordinates: { longitude: '-46.6333', latitude: '-23.5505' },
        },
      }),
    } as unknown as jest.Mocked<PostalCodeService>;

    establishmentOutputMapper = {
      toOutput: jest.fn((establishment) => establishment.toJSON()),
    };

    cnpjService = {
      findInfosByCnpj: jest
        .fn()
        .mockResolvedValue({ legalName: 'My Corporate Reason' }),
    } as unknown as jest.Mocked<CnpjService>;

    registerCollaboratorService = {
      register: jest.fn().mockResolvedValue(Id.ensure()),
    } as unknown as jest.Mocked<RegisterCollaboratorService>;

    statusRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<StatusRepository>;

    sut = new RegisterEstablishmentUseCase(
      uow,
      establishmentQuery,
      planQuery,
      cityQuery,
      establishmentRepository,
      postalCodeService,
      establishmentOutputMapper as unknown as EstablishmentOutputMapper,
      cnpjService,
      registerCollaboratorService,
      statusRepository,
    );
  });

  it('should throw ConflictError when the CNPJ is already registered', async () => {
    establishmentQuery.cnpjExists.mockResolvedValueOnce(true);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new ConflictError(EstablishmentErrorCodeApp.CNPJ_ALREADY_EXISTS),
    );

    expect(cnpjService.findInfosByCnpj).not.toHaveBeenCalled();
    expect(establishmentRepository.create).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the slug is already registered, even if the CNPJ is free', async () => {
    establishmentQuery.cnpjExists.mockResolvedValueOnce(false);
    establishmentQuery.slugExists.mockResolvedValueOnce(true);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new ConflictError(EstablishmentErrorCodeApp.SLUG_ALREADY_EXISTS),
    );

    expect(establishmentRepository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the CNPJ lookup returns nothing', async () => {
    cnpjService.findInfosByCnpj.mockResolvedValueOnce(null);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new NotFoundError(EstablishmentErrorCodeApp.CNPJ_NOT_FOUND),
    );

    expect(postalCodeService.findInfosByPostalCode).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the postal code lookup returns nothing', async () => {
    postalCodeService.findInfosByPostalCode.mockResolvedValueOnce(null);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new NotFoundError(EstablishmentErrorCodeApp.POSTAL_CODE_NOT_FOUND),
    );

    expect(cityQuery.findByNameAndUf).not.toHaveBeenCalled();
  });

  it('should resolve the city by name and UF so same-named cities in other states are not matched', async () => {
    postalCodeService.findInfosByPostalCode.mockResolvedValueOnce({
      postalCode: '74000000',
      uf: 'GO',
      state: 'Goiás',
      city: 'Santa Helena',
      neighborhood: 'Centro',
      street: 'Rua 1',
      location: { coordinates: { longitude: '-49.2', latitude: '-16.6' } },
    });
    const establishment = EstablishmentDataBuilder();
    jest.spyOn(Establishment, 'register').mockReturnValue(establishment);
    jest.spyOn(establishment, 'hasErrors').mockReturnValue(false);

    await sut.execute(validInput());

    expect(cityQuery.findByNameAndUf).toHaveBeenCalledWith(
      'Santa Helena',
      'GO',
    );
  });

  it('should throw NotFoundError when the resolved city cannot be found', async () => {
    cityQuery.findByNameAndUf.mockResolvedValueOnce(null);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new NotFoundError(ErrorCodeApp.CITY_NOT_FOUND),
    );

    expect(establishmentRepository.create).not.toHaveBeenCalled();
  });

  it('should register the establishment and its admin collaborator together when every check passes', async () => {
    const establishment = EstablishmentDataBuilder();
    jest.spyOn(Establishment, 'register').mockReturnValue(establishment);
    jest.spyOn(establishment, 'hasErrors').mockReturnValue(false);

    const input = validInput();
    const result = await sut.execute(input);

    expect(establishmentRepository.create).toHaveBeenCalledWith(establishment);
    expect(registerCollaboratorService.register).toHaveBeenCalledWith({
      email: input.email,
      establishmentId: establishment.id,
      name: input.responsibleName,
      password: input.password,
    });

    expect(statusRepository.create).toHaveBeenCalledTimes(2);

    const createdSystemStatus = statusRepository.create.mock
      .calls[0][0] as Status;
    expect(createdSystemStatus.isSystem).toBe(true);
    expect(createdSystemStatus.isFinal).toBe(false);
    expect(createdSystemStatus.name).toBe('Pedido Confirmado');
    expect(createdSystemStatus.establishmentId).toEqual(establishment.id);

    const createdFinalStatus = statusRepository.create.mock
      .calls[1][0] as Status;
    expect(createdFinalStatus.isFinal).toBe(true);
    expect(createdFinalStatus.isSystem).toBe(false);
    expect(createdFinalStatus.name).toBe('Entregue');
    expect(createdFinalStatus.establishmentId).toEqual(establishment.id);

    expect(result).toEqual(establishment.toJSON());
  });
});
