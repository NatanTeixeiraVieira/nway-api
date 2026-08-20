import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface RoleRepository extends EstablishmentScopedRepository<Role> {
  // Platform-level roles are the rows with no establishment. Scoped by
  // design: a tenant role sharing the name must never be returned here.
  findGlobalByName(name: string): Promise<Role | null>;
  findByCollaboratorId(collaboratorId: Id): Promise<Role | null>;
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean>;
}
