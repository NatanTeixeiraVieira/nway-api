import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'establishment_payment_methods' })
export class EstablishmentPaymentMethodRefSchema<
  Ref = new () => any,
> extends Schema<Ref> {}
