import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import {
  CreateRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CollaboratorRepository
  extends
    FindByIdRepository<Collaborator>,
    CreateRepository<Collaborator>,
    UpdateRepository<Collaborator> {
  findByEmail(email: string): Promise<Collaborator | null>;
  findByEstablishmentIdAndRoleId(
    establishmentId: Id,
    roleId: Id,
  ): Promise<Collaborator | null>;
  existsByEmail(email: string): Promise<boolean>;
}
