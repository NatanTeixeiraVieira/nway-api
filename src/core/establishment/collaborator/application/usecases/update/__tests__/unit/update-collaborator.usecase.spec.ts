import { UpdateCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/update/update-collaborator.usecase';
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

describe('UpdateCollaboratorUseCase unit tests', () => {
  let sut: UpdateCollaboratorUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let findRoleService: jest.Mocked<FindRoleService>;
  let authService: jest.Mocked<AuthService>;

  const establishmentId = Id.ensure();
  const targetId = Id.ensure().value;

  const input = {
    id: targetId,
    name: 'New name',
    email: 'target@example.com',
    password: 'hunter2hunter2',
    active: true,
    roleId: Id.ensure().value,
  };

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
      update: jest.fn(),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    findRoleService = {
      findById: jest.fn().mockResolvedValue(RoleDataBuilder()),
      findCollaboratorRole: jest.fn(),
    } as unknown as jest.Mocked<FindRoleService>;

    authService = {
      updateAuthUser: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    sut = new UpdateCollaboratorUseCase(
      uow,
      collaboratorRepository,
      loggedUserService,
      findRoleService,
      authService,
    );
  });

  // Without this rule, COLLABORATOR_UPDATE alone is enough to overwrite the
  // establishment admin's email and password and take over the account.
  it('should refuse to let a non-admin update the establishment admin', async () => {
    loginAs('Cashier');
    findRoleService.findCollaboratorRole.mockResolvedValue(
      AdminRoleDataBuilder(),
    );

    await expect(sut.execute(input)).rejects.toBeInstanceOf(ForbiddenError);

    expect(collaboratorRepository.update).not.toHaveBeenCalled();
    expect(authService.updateAuthUser).not.toHaveBeenCalled();
  });

  it('should let a non-admin update a peer who is not an admin', async () => {
    loginAs('Cashier');
    findRoleService.findCollaboratorRole.mockResolvedValue(RoleDataBuilder());

    await sut.execute(input);

    expect(collaboratorRepository.update).toHaveBeenCalledTimes(1);
  });

  it('should let an admin update another admin', async () => {
    loginAs(RoleAdminName);
    findRoleService.findCollaboratorRole.mockResolvedValue(
      AdminRoleDataBuilder(),
    );

    await sut.execute(input);

    expect(collaboratorRepository.update).toHaveBeenCalledTimes(1);
  });
});
