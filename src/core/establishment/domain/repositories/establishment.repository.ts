import { Establishment } from '@/core/establishment/domain/entities/establishment.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';

export interface EstablishmentRepository extends CreateRepository<Establishment> {}
