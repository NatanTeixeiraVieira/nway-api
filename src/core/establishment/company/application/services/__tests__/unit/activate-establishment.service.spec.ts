import { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { ActivateEstablishmentService } from '@/core/establishment/company/application/services/activate-establishment.service';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

const makeUow = (): jest.Mocked<UnitOfWork> =>
  ({
    do: jest.fn().mockImplementation((fn: () => Promise<void>) => fn()),
  }) as unknown as jest.Mocked<UnitOfWork>;

const makeEstablishmentRepository = (): jest.Mocked<EstablishmentRepository> =>
  ({
    findById: jest.fn(),
    update: jest.fn(),
  }) as any;

const makeActivateCollaboratorService =
  (): jest.Mocked<ActivateCollaboratorAdminService> =>
    ({
      activate: jest.fn(),
    }) as any;

const makeEstablishment = () => ({
  activate: jest.fn(),
});

const validParams = {
  establishmentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  payerEmail: 'payer@example.com',
  payerName: 'John Doe',
  nextDueDate: new Date('2025-01-01'),
};

type SutTypes = {
  sut: ActivateEstablishmentService;
  uow: jest.Mocked<UnitOfWork>;
  establishmentRepository: jest.Mocked<EstablishmentRepository>;
  activateCollaboratorService: jest.Mocked<ActivateCollaboratorAdminService>;
};

const makeSut = (): SutTypes => {
  const uow = makeUow();
  const establishmentRepository = makeEstablishmentRepository();
  const activateCollaboratorService = makeActivateCollaboratorService();

  const sut = new ActivateEstablishmentService(
    uow,
    establishmentRepository,
    activateCollaboratorService,
  );

  return { sut, uow, establishmentRepository, activateCollaboratorService };
};

describe('ActivateEstablishmentService unit tests', () => {
  describe('finish', () => {
    it('should throw BadRequestError when establishmentId is invalid', async () => {
      const { sut } = makeSut();

      await expect(
        sut.finish({ ...validParams, establishmentId: 'invalid-id' }),
      ).rejects.toThrow(BadRequestError);
    });

    it('should throw BadRequestError with correct error code when establishmentId is invalid', async () => {
      const { sut } = makeSut();

      await expect(
        sut.finish({ ...validParams, establishmentId: 'invalid-id' }),
      ).rejects.toThrow(
        expect.objectContaining({
          message: EstablishmentErrorCodeApp.INVALID_ESTABLISHMENT_ID,
        }),
      );
    });

    it('should throw NotFoundError when establishment is not found', async () => {
      const { sut, establishmentRepository } = makeSut();
      establishmentRepository.findById.mockResolvedValue(null);

      await expect(sut.finish(validParams)).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError with correct error code when establishment is not found', async () => {
      const { sut, establishmentRepository } = makeSut();
      establishmentRepository.findById.mockResolvedValue(null);

      await expect(sut.finish(validParams)).rejects.toThrow(
        expect.objectContaining({
          message: EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
        }),
      );
    });

    it('should call establishment.activate with correct params', async () => {
      const { sut, establishmentRepository } = makeSut();
      const establishment = makeEstablishment();
      establishmentRepository.findById.mockResolvedValue(establishment as any);

      await sut.finish(validParams);

      expect(establishment.activate).toHaveBeenCalledWith({
        nextDueDate: validParams.nextDueDate,
        payerName: validParams.payerName,
        payerEmail: validParams.payerEmail,
      });
    });

    it('should call establishmentRepository.update with the establishment inside uow', async () => {
      const { sut, establishmentRepository } = makeSut();
      const establishment = makeEstablishment();
      establishmentRepository.findById.mockResolvedValue(establishment as any);

      await sut.finish(validParams);

      expect(establishmentRepository.update).toHaveBeenCalledWith(
        establishment,
      );
    });

    it('should call activateCollaboratorService.activate with correct establishmentId inside uow', async () => {
      const { sut, establishmentRepository, activateCollaboratorService } =
        makeSut();
      const establishment = makeEstablishment();
      establishmentRepository.findById.mockResolvedValue(establishment as any);

      await sut.finish(validParams);

      expect(activateCollaboratorService.activate).toHaveBeenCalledWith({
        establishmentId: new Id(validParams.establishmentId),
      });
    });

    it('should execute repository update and collaborator activation inside the unit of work', async () => {
      const { sut, uow, establishmentRepository } = makeSut();
      const establishment = makeEstablishment();
      establishmentRepository.findById.mockResolvedValue(establishment as any);

      await sut.finish(validParams);

      expect(uow.do).toHaveBeenCalledTimes(1);
    });

    it('should not call uow.do when establishment is not found', async () => {
      const { sut, uow, establishmentRepository } = makeSut();
      establishmentRepository.findById.mockResolvedValue(null);

      await expect(sut.finish(validParams)).rejects.toThrow(NotFoundError);
      expect(uow.do).not.toHaveBeenCalled();
    });

    it('should not call uow.do when establishmentId is invalid', async () => {
      const { sut, uow } = makeSut();

      await expect(
        sut.finish({ ...validParams, establishmentId: 'not-a-uuid' }),
      ).rejects.toThrow(BadRequestError);
      expect(uow.do).not.toHaveBeenCalled();
    });

    it('should resolve successfully when all params are valid', async () => {
      const { sut, establishmentRepository } = makeSut();
      const establishment = makeEstablishment();
      establishmentRepository.findById.mockResolvedValue(establishment as any);

      await expect(sut.finish(validParams)).resolves.toBeUndefined();
    });
  });
});
