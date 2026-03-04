import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { Column, Entity } from 'typeorm';

@Entity('establishments')
export class EstablishmentSchema extends EstablishmentRefSchema<EstablishmentSchema> {
  @Column({
    name: 'active',
    type: 'boolean',
    nullable: true,
    default: true,
  })
  active: boolean | null;
}
