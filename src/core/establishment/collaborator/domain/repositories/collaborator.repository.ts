import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';

export interface CollaboratorRepository extends CreateRepository<Collaborator> {}
