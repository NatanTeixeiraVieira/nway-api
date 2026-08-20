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
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('delivery_price')
@Unique('uq_delivery_price__establishment_id_radius_km', [
  'establishmentId',
  'radiusKm',
])
@Index('idx_delivery_price__establishment_id', ['_establishment'])
export class DeliveryPriceSchema extends Schema<DeliveryPriceSchema> {
  @Column({
    name: 'price',
    type: 'numeric',
    precision: 6,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  price: number;

  @Column({
    name: 'radius_km',
    type: 'numeric',
    // precision 2 capped the column at 9.9 km while the DTO accepted up to
    // 1000, so any ordinary radius overflowed on insert.
    precision: 5,
    scale: 1,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  radiusKm: number;

  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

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
