import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CollaboratorRepository extends EstablishmentScopedRepository<Collaborator> {
  findByEmail(email: string): Promise<Collaborator | null>;
  findByEstablishmentIdAndRoleId(
    establishmentId: Id,
    roleId: Id,
  ): Promise<Collaborator | null>;
  existsByEmail(email: string): Promise<boolean>;
}
