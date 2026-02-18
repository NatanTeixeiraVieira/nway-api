import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import {
  CreateRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';

export interface EstablishmentRepository
  extends
    FindByIdRepository<Establishment>,
    CreateRepository<Establishment>,
    UpdateRepository<Establishment> {}
