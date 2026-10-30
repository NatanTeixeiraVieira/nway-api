import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import { buildEditLockKey } from '@/core/establishment/edit-lock/application/services/build-edit-lock-key';
import {
  EditLockRepository,
  EditLockResourceType,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';

type Input = {
  resourceType: EditLockResourceType;
  resourceId?: string;
  sessionId?: string;
};

/**
 * Guards a save of a shared, form-edited resource: only the tab currently
 * holding a valid edit lock may write it. Without this, a tab whose lock
 * expired could still overwrite whatever the next editor saved.
 */
export class AssertEditLockService {
  constructor(
    private readonly editLockRepository: EditLockRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async assertHeld(input: Input): Promise<void> {
    if (!input.sessionId) {
      throw new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD);
    }

    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const holder = await this.editLockRepository.findActiveHolder(
      buildEditLockKey(
        loggedUser.establishmentId,
        input.resourceType,
        input.resourceId,
      ),
    );

    if (
      holder?.sessionId !== input.sessionId ||
      holder.collaboratorId.value !== loggedUser.id
    ) {
      throw new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD);
    }
  }
}
