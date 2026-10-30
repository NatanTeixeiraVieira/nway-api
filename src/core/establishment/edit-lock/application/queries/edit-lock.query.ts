import { EditLockResourceType } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export type EditLockEditor = {
  id: string;
  name: string;
};

export interface EditLockQuery {
  /**
   * Who else is editing each of the given items right now, for the "Em
   * edição por Fulano" badge in listings. Items nobody else is editing are
   * absent; the viewer's own locks are left out, since the badge is a
   * warning about other people.
   */
  findActiveEditors(
    establishmentId: Id,
    resourceType: EditLockResourceType,
    resourceIds: string[],
    viewerCollaboratorId: string,
  ): Promise<Map<string, EditLockEditor>>;
}
