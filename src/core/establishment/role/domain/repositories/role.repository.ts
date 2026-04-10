import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface RoleRepository extends CreateRepository<Role> {
  findByName(name: string): Promise<Role | null>;
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean>;
}
