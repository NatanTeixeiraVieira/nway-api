import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity('establishment_suspensions')
export class EstablishmentSuspensionSchema extends Schema<EstablishmentSuspensionSchema> {
  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;

  @Column({
    name: 'event_type',
    type: 'varchar',
    length: 20,
    nullable: false,
    default: 'suspension',
  })
  eventType: 'suspension' | 'deactivation';

  @Column({ name: 'suspended_at', type: 'timestamptz', nullable: false })
  suspendedAt: Date;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ name: 'suspension_reason', type: 'text', nullable: false })
  suspensionReason: string;

  @Column({ name: 'reactivated_at', type: 'timestamptz', nullable: true })
  reactivatedAt: Date | null;

  @Column({ name: 'reactivation_reason', type: 'text', nullable: true })
  reactivationReason: string | null;

  @Column({
    name: 'auto_expired',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  autoExpired: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', nullable: true })
  createdAt: Date | null;
}
