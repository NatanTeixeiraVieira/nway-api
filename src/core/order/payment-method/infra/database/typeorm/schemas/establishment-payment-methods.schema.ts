import { PaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/payment-method.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';

@Entity('establishment_payment_methods')
@Index('idx_establishment_payment_methods__establishment_id', [
  '_establishment',
])
@Index('idx_establishment_payment_methods__payment_method_id', [
  'paymentMethod',
])
export class EstablishmentPaymentMethodsSchema extends Schema<EstablishmentPaymentMethodsSchema> {
  @Column({ name: 'name', type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'active', type: 'boolean' })
  active: boolean;

  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @ManyToOne(
    () => PaymentMethodsSchema,
    (paymentMethod) => paymentMethod.establishmentPaymentMethods,
  )
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod?: PaymentMethodsSchema | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  createdBy: CollaboratorRefSchema;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorRefSchema, { nullable: true })
  deletedBy: CollaboratorRefSchema | null;

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;
}
