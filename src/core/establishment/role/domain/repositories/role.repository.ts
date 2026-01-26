import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';

export interface RoleRepository {
  findByName(name: string): Promise<Role | null>;
}
