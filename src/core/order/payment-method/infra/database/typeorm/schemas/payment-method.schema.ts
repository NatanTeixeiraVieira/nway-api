import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('payment_methods')
@Unique('uq_payment_methods__code', ['code'])
export class PaymentMethodsSchema extends Schema<PaymentMethodsSchema> {
  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'code', type: 'varchar', length: 100 })
  code: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(
    () => EstablishmentPaymentMethodsSchema,
    (establishmentPaymentMethods) => establishmentPaymentMethods.paymentMethod,
  )
  establishmentPaymentMethods: EstablishmentPaymentMethodsSchema[];
}
