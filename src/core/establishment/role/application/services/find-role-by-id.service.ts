import {
  Role,
  RoleAdminName,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';

export class FindRoleService {
  constructor(private readonly roleRepository: RoleRepository) {}

  async findAdminRole(): Promise<Role> {
    const adminRole = await this.roleRepository.findByName(RoleAdminName);

    if (!adminRole) {
      throw new InternalServerError('Role not found');
    }

    return adminRole;
  }
}
