import {
  EditLockKey,
  EditLockResourceType,
  EditLockResourceTypes,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { Id } from '@/shared/domain/vos/id.vo';

// The establishment itself is edited by more than one screen (settings and
// personalization both write its name/description), so it's one lock keyed
// by its own id rather than by anything the client sends.
export const buildEditLockKey = (
  establishmentId: Id,
  resourceType: EditLockResourceType,
  resourceId?: string,
): EditLockKey => ({
  establishmentId,
  resourceType,
  resourceId:
    resourceType === EditLockResourceTypes.ESTABLISHMENT
      ? establishmentId
      : Id.ensure(resourceId),
});
