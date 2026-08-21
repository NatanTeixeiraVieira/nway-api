import {
  RolePermissions,
  RoleQuery,
} from '@/core/establishment/role/application/queries/role.query';
import {
  Role,
  RoleAdminName,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { Id } from '@/shared/domain/vos/id.vo';

export class FindRoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly roleQuery: RoleQuery,
  ) {}

  async findCollaboratorRole(collaboratorId: string): Promise<Role> {
    const role = await this.roleRepository.findByCollaboratorId(
      Id.ensure(collaboratorId),
    );

    if (!role) {
      throw new InternalServerError('Role not found');
    }

    return role;
  }

  async findAdminRole(): Promise<Role> {
    const adminRole = await this.roleRepository.findGlobalByName(RoleAdminName);

    if (!adminRole) {
      throw new InternalServerError('Role not found');
    }

    return adminRole;
  }

  async findById(id: string): Promise<Role | null> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    return await this.roleRepository.findById(
      Id.ensure(id),
      loggedUser.establishmentId,
    );
  }

  async findRolePermissions(
    id: string,
    establishmentId: string,
    isGlobalAdminRole: boolean,
  ): Promise<RolePermissions[]> {
    const [permissions] = await this.roleQuery.findPermissions(
      Id.ensure(id),
      Id.ensure(establishmentId),
      isGlobalAdminRole,
    );

    return permissions;
  }
}
