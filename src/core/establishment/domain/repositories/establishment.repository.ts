import { Establishment } from '@/core/establishment/domain/entities/establishment.entity';
import { CreateRepository } from '@/shared/domain/repositories/repository';

export interface EstablishmentRespository extends CreateRepository<Establishment> {}
