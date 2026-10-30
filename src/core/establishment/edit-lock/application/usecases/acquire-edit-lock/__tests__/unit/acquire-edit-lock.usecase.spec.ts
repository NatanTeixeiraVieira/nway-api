import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import { AcquireEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/acquire-edit-lock/acquire-edit-lock.usecase';
import {
  EditLockRepository,
  EditLockResourceTypes,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('AcquireEditLockUseCase unit tests', () => {
  let sut: AcquireEditLockUseCase;
  let editLockRepository: jest.Mocked<EditLockRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const collaborator: CollaboratorContext = {
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  };
  const sessionId = Id.ensure().value;
  const lease = {
    acquiredAt: new Date('2026-10-21T10:00:00Z'),
    lastActivityAt: new Date('2026-10-21T10:05:00Z'),
  };

  beforeEach(() => {
    editLockRepository = {
      tryAcquire: jest.fn(),
      tryHeartbeat: jest.fn(),
      release: jest.fn(),
      findActiveHolder: jest.fn(),
    } as unknown as jest.Mocked<EditLockRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(collaborator),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new AcquireEditLockUseCase(editLockRepository, loggedUserService);
  });

  const acquire = () =>
    sut.execute({
      resourceType: EditLockResourceTypes.PAGE,
      resourceId: Id.ensure().value,
      sessionId,
    });

  it('returns the lease and the idle deadline when the lock is free', async () => {
    editLockRepository.tryAcquire.mockResolvedValue(lease);

    await expect(acquire()).resolves.toEqual({
      acquired: true,
      acquiredAt: lease.acquiredAt,
      idleExpiresAt: new Date('2026-10-21T10:20:00Z'),
    });
  });

  it('reports who is editing when another tab holds the lock', async () => {
    const otherCollaboratorId = Id.ensure();
    editLockRepository.tryAcquire.mockResolvedValue(null);
    editLockRepository.findActiveHolder.mockResolvedValue({
      collaboratorId: otherCollaboratorId,
      collaboratorName: 'Fulano',
      sessionId: Id.ensure().value,
    });

    await expect(acquire()).resolves.toEqual({
      acquired: false,
      holder: {
        id: otherCollaboratorId.value,
        name: 'Fulano',
        sameCollaborator: false,
      },
    });
  });

  it('flags the logged collaborator holding the lock in another tab', async () => {
    editLockRepository.tryAcquire.mockResolvedValue(null);
    editLockRepository.findActiveHolder.mockResolvedValue({
      collaboratorId: Id.ensure(collaborator.id),
      collaboratorName: 'Eu',
      sessionId: Id.ensure().value,
    });

    const output = await acquire();

    expect(output).toMatchObject({ holder: { sameCollaborator: true } });
  });

  it('retries once when the holder let go between the failed acquire and the lookup', async () => {
    editLockRepository.tryAcquire
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(lease);
    editLockRepository.findActiveHolder.mockResolvedValue(null);

    await expect(acquire()).resolves.toMatchObject({ acquired: true });
    expect(editLockRepository.tryAcquire).toHaveBeenCalledTimes(2);
  });

  it('rejects a request without an edit session', async () => {
    await expect(
      sut.execute({
        resourceType: EditLockResourceTypes.PAGE,
        resourceId: Id.ensure().value,
      }),
    ).rejects.toThrow(
      new BadRequestError(EditLockErrorCodeApp.INVALID_EDIT_SESSION),
    );
    expect(editLockRepository.tryAcquire).not.toHaveBeenCalled();
  });
});
