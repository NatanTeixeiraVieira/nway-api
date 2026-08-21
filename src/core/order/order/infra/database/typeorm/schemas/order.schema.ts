import { EstablishmentPaymentMethodRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-payment-method-ref.schema';
import { CustomerRefSchema } from '@/shared/infra/database/typeorm/schemas/customer-ref.schema';
import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { OrderStatusRefSchema } from '@/shared/infra/database/typeorm/schemas/order-status-ref.schema';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity('orders')
@Index('idx_orders_establishment_customer_status_payment', [
  '_establishment',
  '_customer',
  '_status',
  '_establishmentPaymentMethod',
])
export class OrderSchema extends Schema<OrderSchema> {
  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: false })
  customerId: string;

  @Column({ name: 'status_id', type: 'uuid', nullable: false })
  statusId: string;

  @Column({ name: 'cancelation_reason', type: 'text', nullable: true })
  cancelationReason: string | null;

  @Column({
    name: 'cancelation_source',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  cancelationSource: string | null;

  @Column({ name: 'canceled_at', type: 'timestamptz', nullable: true })
  canceledAt: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @Column({
    name: 'value',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  value: number;

  @Column({
    name: 'delivery_value',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  deliveryValue: number;

  @Column({
    name: 'final_value',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  finalValue: number;

  @Column({
    name: 'establishment_payment_method_id',
    type: 'uuid',
    nullable: false,
  })
  establishmentPaymentMethodId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', nullable: true })
  createdAt: Date | null;

  @Column({ name: 'observation', type: 'text', nullable: true })
  observation: string | null;

  @Column({ name: 'order_number', type: 'int' })
  @Generated('increment')
  orderNumber?: number;

  @Column({
    name: 'delivery_postal_code',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  deliveryPostalCode: string;

  @Column({
    name: 'delivery_street',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  deliveryStreet: string;

  @Column({
    name: 'delivery_street_number',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  deliveryStreetNumber: string | null;

  @Column({
    name: 'delivery_complement',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  deliveryComplement: string | null;

  @Column({
    name: 'delivery_neighborhood',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  deliveryNeighborhood: string | null;

  @Column({ name: 'delivery_city_id', type: 'uuid', nullable: true })
  deliveryCityId: string | null;

  @ManyToOne(() => CitySchema, { nullable: true })
  @JoinColumn({ name: 'delivery_city_id' })
  deliveryCity?: CitySchema | null;

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;

  @ManyToOne(() => CustomerRefSchema)
  @JoinColumn({ name: 'customer_id' })
  private _customer?: never;

  @ManyToOne(() => OrderStatusRefSchema)
  @JoinColumn({ name: 'status_id' })
  private _status?: never;

  @ManyToOne(() => EstablishmentPaymentMethodRefSchema)
  @JoinColumn({ name: 'establishment_payment_method_id' })
  private _establishmentPaymentMethod?: never;
}
