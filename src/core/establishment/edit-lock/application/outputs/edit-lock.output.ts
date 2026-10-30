import { EDIT_LOCK_IDLE_TIMEOUT_MINUTES } from '@/core/establishment/edit-lock/domain/constants/edit-lock-limits';
import {
  EditLockHolder,
  EditLockLease,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';

export type EditLockHolderOutput = {
  id: string;
  name: string;
  // The same collaborator editing in another tab gets a different message.
  sameCollaborator: boolean;
};

export type EditLockLeaseOutput = {
  acquiredAt: Date;
  idleExpiresAt: Date;
};

export const toEditLockHolderOutput = (
  holder: EditLockHolder,
  loggedCollaboratorId: string,
): EditLockHolderOutput => ({
  id: holder.collaboratorId.value,
  name: holder.collaboratorName,
  sameCollaborator: holder.collaboratorId.value === loggedCollaboratorId,
});

export const toEditLockLeaseOutput = (
  lease: EditLockLease,
): EditLockLeaseOutput => ({
  acquiredAt: lease.acquiredAt,
  idleExpiresAt: new Date(
    lease.lastActivityAt.getTime() + EDIT_LOCK_IDLE_TIMEOUT_MINUTES * 60_000,
  ),
});
