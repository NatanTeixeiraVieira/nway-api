import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'establishments' })
export class EstablishmentRefSchema<Ref = new () => any> extends Schema<Ref> {}
