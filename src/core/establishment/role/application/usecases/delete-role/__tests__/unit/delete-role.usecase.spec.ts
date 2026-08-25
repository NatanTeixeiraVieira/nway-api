import { RoleQuery } from '@/core/establishment/role/application/queries/role.query';
import { DeleteRoleUseCase } from '@/core/establishment/role/application/usecases/delete-role/delete-role.usecase';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleDataBuilder } from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeleteRoleUseCase unit tests', () => {
  let sut: DeleteRoleUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let roleRepository: jest.Mocked<RoleRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let roleQuery: jest.Mocked<RoleQuery>;

  const establishmentId = Id.ensure();
  const input = { id: Id.ensure().value };

  beforeEach(() => {
    uow = {
      do: jest.fn().mockImplementation(async (fn: () => Promise<void>) => fn()),
    } as unknown as jest.Mocked<UnitOfWork>;

    roleRepository = {
      findById: jest.fn().mockResolvedValue(RoleDataBuilder()),
      delete: jest.fn(),
    } as unknown as jest.Mocked<RoleRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue({
        id: Id.ensure().value,
        context: 'collaborator',
        establishmentId,
        isEnabled: true,
        roleName: 'Cashier',
        permissions: [],
      }),
    } as unknown as jest.Mocked<LoggedUserService>;

    roleQuery = {
      hasCollaborators: jest.fn(),
    } as unknown as jest.Mocked<RoleQuery>;

    sut = new DeleteRoleUseCase(
      uow,
      roleRepository,
      loggedUserService,
      roleQuery,
    );
  });

  it('should delete a role with no collaborators assigned', async () => {
    roleQuery.hasCollaborators.mockResolvedValue(false);

    await sut.execute(input);

    expect(roleRepository.delete).toHaveBeenCalledTimes(1);
  });

  it('should refuse to delete a role still assigned to collaborators', async () => {
    roleQuery.hasCollaborators.mockResolvedValue(true);

    await expect(sut.execute(input)).rejects.toBeInstanceOf(ConflictError);

    expect(roleRepository.delete).not.toHaveBeenCalled();
  });
});
