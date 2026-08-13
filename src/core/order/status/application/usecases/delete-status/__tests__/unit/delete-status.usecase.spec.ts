import { StatusErrorCodeApp } from '@/core/order/status/application/error/code/status-error-code-app';
import { DeleteStatusUseCase } from '@/core/order/status/application/usecases/delete-status/delete-status.usecase';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeleteStatusUseCase unit tests', () => {
  let sut: DeleteStatusUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let statusRepository: jest.Mocked<StatusRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    statusRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<StatusRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new DeleteStatusUseCase(uow, statusRepository, loggedUserService);
  });

  it('should throw NotFoundError when the status does not exist', async () => {
    statusRepository.findById.mockResolvedValueOnce(null);

    await expect(sut.execute({ id: Id.ensure().value })).rejects.toThrow(
      new NotFoundError(StatusErrorCodeApp.STATUS_NOT_FOUND),
    );

    expect(statusRepository.delete).not.toHaveBeenCalled();
  });

  it('should reject deleting a system-protected status', async () => {
    const collaborator = makeCollaborator();
    loggedUserService.getLoggedUser.mockReturnValue(collaborator);

    const systemStatus = Status.createSystemStatus({
      establishmentId: collaborator.establishmentId,
      createdBy: Id.ensure(),
      name: 'Pedido Confirmado',
      description: 'Status padrão do sistema.',
      color: '#22C55E',
      allowCancellation: true,
    });
    statusRepository.findById.mockResolvedValueOnce(systemStatus);

    await expect(sut.execute({ id: systemStatus.id.value })).rejects.toThrow(
      new ConflictError(StatusErrorCodeApp.SYSTEM_STATUS_CANNOT_BE_DELETED),
    );

    expect(statusRepository.delete).not.toHaveBeenCalled();
  });

  it('should reject deleting the final (delivered) status', async () => {
    const collaborator = makeCollaborator();
    loggedUserService.getLoggedUser.mockReturnValue(collaborator);

    const finalStatus = Status.createFinalStatus({
      establishmentId: collaborator.establishmentId,
      createdBy: Id.ensure(),
      name: 'Entregue',
      description: 'Seu pedido foi entregue',
      color: '#0EA5E9',
      allowCancellation: false,
    });
    statusRepository.findById.mockResolvedValueOnce(finalStatus);

    await expect(sut.execute({ id: finalStatus.id.value })).rejects.toThrow(
      new ConflictError(StatusErrorCodeApp.FINAL_STATUS_CANNOT_BE_DELETED),
    );

    expect(statusRepository.delete).not.toHaveBeenCalled();
  });

  it('should delete a non-system status', async () => {
    const collaborator = makeCollaborator();
    loggedUserService.getLoggedUser.mockReturnValue(collaborator);

    const status = Status.create({
      establishmentId: collaborator.establishmentId,
      createdBy: Id.ensure(),
      name: 'Em preparo',
      description: 'Pedido em preparo.',
      color: '#F59E0B',
      allowCancellation: false,
    });
    statusRepository.findById.mockResolvedValueOnce(status);

    await sut.execute({ id: status.id.value });

    expect(statusRepository.delete).toHaveBeenCalledWith(status);
  });
});
