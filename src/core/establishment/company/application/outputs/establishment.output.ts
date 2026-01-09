import {
  Establishment,
  EstablishmentAudit,
  EstablishmentProps,
} from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type EstablishmentOutput = EstablishmentProps &
  EntityProps<EstablishmentAudit>;

export class EstablishmentOutputMapper extends OutputMapper<
  Establishment,
  EstablishmentOutput
> {}
