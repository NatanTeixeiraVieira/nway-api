import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface RoleRepository extends EstablishmentScopedRepository<Role> {
  findByName(name: string): Promise<Role | null>;
  findByCollaboratorId(collaboratorId: Id): Promise<Role | null>;
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean>;
}
