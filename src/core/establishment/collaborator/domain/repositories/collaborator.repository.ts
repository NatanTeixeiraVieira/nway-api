import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';

export interface CollaboratorRepository
  extends CreateRepository<Collaborator>, UpdateRepository<Collaborator> {
  findByEmail(email: string): Promise<Collaborator | null>;
}
