import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';

export class EstablishmentSchema extends EstablishmentRefSchema<EstablishmentSchema> {
  active: boolean;
}
