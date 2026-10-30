import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import {
  EditLockRepository,
  EditLockResourceTypes,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('AssertEditLockService unit tests', () => {
  let sut: AssertEditLockService;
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
  const productId = Id.ensure().value;

  const holder = (overrides: {
    sessionId?: string;
    collaboratorId?: string;
  }) => ({
    collaboratorId: Id.ensure(overrides.collaboratorId ?? collaborator.id),
    collaboratorName: 'Fulano',
    sessionId: overrides.sessionId ?? sessionId,
  });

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

    sut = new AssertEditLockService(editLockRepository, loggedUserService);
  });

  const assertHeld = (sessionIdToSend?: string) =>
    sut.assertHeld({
      resourceType: EditLockResourceTypes.PRODUCT,
      resourceId: productId,
      sessionId: sessionIdToSend,
    });

  it('allows the save when this tab holds a valid lock', async () => {
    editLockRepository.findActiveHolder.mockResolvedValue(holder({}));

    await expect(assertHeld(sessionId)).resolves.toBeUndefined();
  });

  it('refuses a save without an edit session', async () => {
    await expect(assertHeld(undefined)).rejects.toThrow(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );
    expect(editLockRepository.findActiveHolder).not.toHaveBeenCalled();
  });

  it('refuses a save when nobody holds a valid lock (expired)', async () => {
    editLockRepository.findActiveHolder.mockResolvedValue(null);

    await expect(assertHeld(sessionId)).rejects.toThrow(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );
  });

  it('refuses a save when another tab holds the lock', async () => {
    editLockRepository.findActiveHolder.mockResolvedValue(
      holder({ sessionId: Id.ensure().value }),
    );

    await expect(assertHeld(sessionId)).rejects.toThrow(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );
  });

  it('refuses a save when the session belongs to another collaborator', async () => {
    editLockRepository.findActiveHolder.mockResolvedValue(
      holder({ collaboratorId: Id.ensure().value }),
    );

    await expect(assertHeld(sessionId)).rejects.toThrow(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );
  });

  it('keys the establishment lock by the logged establishment, ignoring any client id', async () => {
    editLockRepository.findActiveHolder.mockResolvedValue(holder({}));

    await sut.assertHeld({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: Id.ensure().value,
      sessionId,
    });

    expect(editLockRepository.findActiveHolder).toHaveBeenCalledWith({
      establishmentId: collaborator.establishmentId,
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: collaborator.establishmentId,
    });
  });
});
