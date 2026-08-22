import { DeleteCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/delete/delete-collaborator.usecase';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import {
  AdminRoleDataBuilder,
  RoleDataBuilder,
} from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeleteCollaboratorUseCase unit tests', () => {
  let sut: DeleteCollaboratorUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let authService: jest.Mocked<AuthService>;
  let findRoleService: jest.Mocked<FindRoleService>;

  const establishmentId = Id.ensure();
  const targetId = Id.ensure().value;

  const input = { id: targetId };

  const loginAs = (roleName: string) =>
    loggedUserService.getLoggedUser.mockReturnValue({
      id: Id.ensure().value,
      context: 'collaborator',
      establishmentId,
      isEnabled: true,
      roleName,
      permissions: [],
    });

  beforeEach(() => {
    uow = {
      do: jest.fn().mockImplementation(async (fn: () => Promise<void>) => fn()),
    } as unknown as jest.Mocked<UnitOfWork>;

    collaboratorRepository = {
      findById: jest.fn().mockResolvedValue(CollaboratorDataBuilder()),
      delete: jest.fn(),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    authService = {
      deactivateAuthUser: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    findRoleService = {
      findCollaboratorRole: jest.fn(),
    } as unknown as jest.Mocked<FindRoleService>;

    sut = new DeleteCollaboratorUseCase(
      uow,
      collaboratorRepository,
      loggedUserService,
      authService,
      findRoleService,
    );
  });

  it('should refuse to let a non-admin delete the establishment admin', async () => {
    loginAs('Cashier');
    findRoleService.findCollaboratorRole.mockResolvedValue(
      AdminRoleDataBuilder(),
    );

    await expect(sut.execute(input)).rejects.toBeInstanceOf(ForbiddenError);

    expect(collaboratorRepository.delete).not.toHaveBeenCalled();
    expect(authService.deactivateAuthUser).not.toHaveBeenCalled();
  });

  it('should let a non-admin delete a peer who is not an admin', async () => {
    loginAs('Cashier');
    findRoleService.findCollaboratorRole.mockResolvedValue(RoleDataBuilder());

    await sut.execute(input);

    expect(collaboratorRepository.delete).toHaveBeenCalledTimes(1);
  });

  // The establishment admin is a single, never-re-grantable role per
  // establishment - deleting it (even by another admin, or itself) would
  // permanently lock the establishment out of its own admin panel.
  it('should refuse to let an admin delete another admin (including itself)', async () => {
    loginAs(RoleAdminName);
    findRoleService.findCollaboratorRole.mockResolvedValue(
      AdminRoleDataBuilder(),
    );

    await expect(sut.execute(input)).rejects.toBeInstanceOf(ForbiddenError);

    expect(collaboratorRepository.delete).not.toHaveBeenCalled();
    expect(authService.deactivateAuthUser).not.toHaveBeenCalled();
  });

  it('should let an admin delete a non-admin collaborator', async () => {
    loginAs(RoleAdminName);
    findRoleService.findCollaboratorRole.mockResolvedValue(RoleDataBuilder());

    await sut.execute(input);

    expect(collaboratorRepository.delete).toHaveBeenCalledTimes(1);
  });
});
