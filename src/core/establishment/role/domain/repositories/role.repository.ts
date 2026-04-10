import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { FindByIdEstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface RoleRepository
  extends
    FindByIdEstablishmentScopedRepository<Role>,
    CreateRepository<Role>,
    UpdateRepository<Role> {
  findByName(name: string): Promise<Role | null>;
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean>;
}
