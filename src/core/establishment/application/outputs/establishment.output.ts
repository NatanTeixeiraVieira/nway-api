import {
  Establishment,
  EstablishmentProps,
} from '@/core/establishment/domain/entities/establishment.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';

export type EstablishmentOutput = EstablishmentProps;

export class EstablishmentOutputMapper extends OutputMapper<
  Establishment,
  EstablishmentOutput
> {}
