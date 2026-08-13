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

@Entity('order_statuses')
@Unique('uq_order_statuses__establishment_id_name', ['establishmentId', 'name'])
@Index('idx_order_statuses__establishment_id', ['_establishment'])
export class StatusSchema extends Schema<StatusSchema> {
  @Column({ name: 'name', type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: false })
  description: string;

  @Column({ name: 'color', type: 'varchar', length: 8, nullable: false })
  color: string;

  @Column({ name: 'allow_cancellation', type: 'boolean', nullable: false })
  allowCancellation: boolean;

  @Column({
    name: 'is_system',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  isSystem: boolean;

  @Column({
    name: 'is_final',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  isFinal: boolean;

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
  createdBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorRefSchema, { nullable: true })
  deletedBy: CollaboratorRefSchema | null;

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;
}
