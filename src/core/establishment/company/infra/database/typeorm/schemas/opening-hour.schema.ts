import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { WeekdaySchema } from '@/core/establishment/company/infra/database/typeorm/schemas/weekday.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';

@Entity('opening_hours')
export class OpeningHourSchema extends Schema<OpeningHourSchema> {
  @Column({
    name: 'start_time',
    type: 'time',
    nullable: false,
  })
  startTime: string;

  @Column({
    name: 'end_time',
    type: 'time',
    nullable: false,
  })
  endTime: string;

  @JoinColumn({ name: 'weekday_id' })
  @ManyToOne(() => WeekdaySchema, (weekday) => weekday.openingHours)
  weekday: WeekdaySchema;

  @JoinColumn({ name: 'establishment_id' })
  @ManyToOne(() => EstablishmentSchema)
  establishment: EstablishmentSchema;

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
}
