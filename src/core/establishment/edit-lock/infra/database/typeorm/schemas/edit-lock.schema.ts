import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity, Unique } from 'typeorm';

@Entity('edit_locks')
@Unique('uq_edit_locks__establishment_id_resource_type_resource_id', [
  'establishmentId',
  'resourceType',
  'resourceId',
])
export class EditLockSchema extends Schema<EditLockSchema> {
  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @Column({ name: 'resource_type', type: 'varchar', length: 30 })
  resourceType: string;

  @Column({ name: 'resource_id', type: 'uuid', nullable: false })
  resourceId: string;

  @Column({ name: 'collaborator_id', type: 'uuid', nullable: false })
  collaboratorId: string;

  @Column({ name: 'session_id', type: 'uuid', nullable: false })
  sessionId: string;

  @Column({ name: 'acquired_at', type: 'timestamptz', nullable: false })
  acquiredAt: Date;

  @Column({ name: 'heartbeat_at', type: 'timestamptz', nullable: false })
  heartbeatAt: Date;

  @Column({ name: 'last_activity_at', type: 'timestamptz', nullable: false })
  lastActivityAt: Date;
}
