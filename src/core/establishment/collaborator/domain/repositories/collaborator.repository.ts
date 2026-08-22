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
  // Unscoped on purpose: the forgot/reset-password flow authenticates the
  // caller via the emailed token, not a logged-in establishment session, so
  // there is no establishmentId to scope by at this point.
  findByIdUnscoped(id: Id): Promise<Collaborator | null>;
  tryConsumePasswordResetToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean>;
}
