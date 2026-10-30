import {
  EditLockHolder,
  EditLockKey,
  EditLockLease,
  EditLockRepository,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { activeEditLockCondition } from '@/core/establishment/edit-lock/infra/database/typeorm/repositories/edit-lock-sql';
import { EditLockSchema } from '@/core/establishment/edit-lock/infra/database/typeorm/schemas/edit-lock.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

type LeaseRow = { acquired_at: Date; last_activity_at: Date };

const toLease = (row?: LeaseRow): EditLockLease | null =>
  row
    ? { acquiredAt: row.acquired_at, lastActivityAt: row.last_activity_at }
    : null;

type HolderRow = {
  collaborator_id: string;
  collaborator_name: string;
  session_id: string;
};

const keyParams = (key: EditLockKey) => [
  key.establishmentId.value,
  key.resourceType,
  key.resourceId.value,
];

export class EditLockTypeOrmRepository implements EditLockRepository {
  constructor(
    @InjectRepository(EditLockSchema)
    private readonly editLockRepository: Repository<EditLockSchema>,
  ) {}

  // One statement: the unique key serializes concurrent acquirers, and the
  // DO UPDATE only fires when the current row is ours or has expired, so a
  // valid lock held by another session is never taken over.
  async tryAcquire(
    key: EditLockKey,
    collaboratorId: Id,
    sessionId: string,
  ): Promise<EditLockLease | null> {
    const rows: LeaseRow[] = await this.editLockRepository.query(
      `INSERT INTO edit_locks AS el (
         establishment_id, resource_type, resource_id,
         collaborator_id, session_id,
         acquired_at, heartbeat_at, last_activity_at
       )
       VALUES ($1, $2, $3, $4, $5, now(), now(), now())
       ON CONFLICT (establishment_id, resource_type, resource_id) DO UPDATE
       SET collaborator_id = EXCLUDED.collaborator_id,
           session_id = EXCLUDED.session_id,
           acquired_at = CASE
             WHEN el.session_id = EXCLUDED.session_id THEN el.acquired_at
             ELSE now()
           END,
           heartbeat_at = now(),
           last_activity_at = now()
       WHERE el.session_id = EXCLUDED.session_id
          OR NOT (${activeEditLockCondition('el')})
       RETURNING el.acquired_at, el.last_activity_at`,
      [...keyParams(key), collaboratorId.value, sessionId],
    );

    return toLease(rows[0]);
  }

  async tryHeartbeat(
    key: EditLockKey,
    sessionId: string,
    active: boolean,
  ): Promise<EditLockLease | null> {
    const [rows]: [LeaseRow[], number] = await this.editLockRepository.query(
      `UPDATE edit_locks AS el
       SET heartbeat_at = now(),
           last_activity_at = CASE WHEN $5 THEN now() ELSE el.last_activity_at END
       WHERE el.establishment_id = $1
         AND el.resource_type = $2
         AND el.resource_id = $3
         AND el.session_id = $4
         AND ${activeEditLockCondition('el')}
       RETURNING el.acquired_at, el.last_activity_at`,
      [...keyParams(key), sessionId, active],
    );

    return toLease(rows[0]);
  }

  async release(key: EditLockKey, sessionId: string): Promise<void> {
    await this.editLockRepository.query(
      `DELETE FROM edit_locks
       WHERE establishment_id = $1
         AND resource_type = $2
         AND resource_id = $3
         AND session_id = $4`,
      [...keyParams(key), sessionId],
    );
  }

  async findActiveHolder(key: EditLockKey): Promise<EditLockHolder | null> {
    const rows: HolderRow[] = await this.editLockRepository.query(
      `SELECT el.collaborator_id, el.session_id, c.name AS collaborator_name
       FROM edit_locks el
       JOIN collaborators c ON c.id = el.collaborator_id
       WHERE el.establishment_id = $1
         AND el.resource_type = $2
         AND el.resource_id = $3
         AND ${activeEditLockCondition('el')}`,
      keyParams(key),
    );

    const row = rows[0];

    if (!row) return null;

    return {
      collaboratorId: Id.ensure(row.collaborator_id),
      collaboratorName: row.collaborator_name,
      sessionId: row.session_id,
    };
  }
}
