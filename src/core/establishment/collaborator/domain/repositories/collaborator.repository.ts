import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { FindByIdEstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CollaboratorRepository
  extends
    FindByIdEstablishmentScopedRepository<Collaborator>,
    CreateRepository<Collaborator>,
    UpdateRepository<Collaborator> {
  findByEmail(email: string): Promise<Collaborator | null>;
  findByEstablishmentIdAndRoleId(
    establishmentId: Id,
    roleId: Id,
  ): Promise<Collaborator | null>;
  existsByEmail(email: string): Promise<boolean>;
}
