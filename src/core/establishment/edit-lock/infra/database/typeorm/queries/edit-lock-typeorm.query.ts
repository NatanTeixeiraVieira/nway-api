import {
  EditLockEditor,
  EditLockQuery,
} from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockResourceType } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { activeEditLockCondition } from '@/core/establishment/edit-lock/infra/database/typeorm/repositories/edit-lock-sql';
import { EditLockSchema } from '@/core/establishment/edit-lock/infra/database/typeorm/schemas/edit-lock.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

type EditorRow = {
  resource_id: string;
  collaborator_id: string;
  collaborator_name: string;
};

export class EditLockTypeOrmQuery implements EditLockQuery {
  constructor(
    @InjectRepository(EditLockSchema)
    private readonly editLockRepository: Repository<EditLockSchema>,
  ) {}

  async findActiveEditors(
    establishmentId: Id,
    resourceType: EditLockResourceType,
    resourceIds: string[],
    viewerCollaboratorId: string,
  ): Promise<Map<string, EditLockEditor>> {
    if (resourceIds.length === 0) return new Map();

    const rows: EditorRow[] = await this.editLockRepository.query(
      `SELECT el.resource_id, el.collaborator_id, c.name AS collaborator_name
       FROM edit_locks el
       JOIN collaborators c ON c.id = el.collaborator_id
       WHERE el.establishment_id = $1
         AND el.resource_type = $2
         AND el.resource_id = ANY($3::uuid[])
         AND el.collaborator_id <> $4
         AND ${activeEditLockCondition('el')}`,
      [establishmentId.value, resourceType, resourceIds, viewerCollaboratorId],
    );

    return new Map(
      rows.map((row) => [
        row.resource_id,
        { id: row.collaborator_id, name: row.collaborator_name },
      ]),
    );
  }
}
