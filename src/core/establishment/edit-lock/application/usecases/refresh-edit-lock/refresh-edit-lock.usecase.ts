import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import {
  EditLockLeaseOutput,
  toEditLockLeaseOutput,
} from '@/core/establishment/edit-lock/application/outputs/edit-lock.output';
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
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  resourceType: EditLockResourceType;
  resourceId?: string;
  sessionId?: string;
  active: boolean;
};

export class RefreshEditLockUseCase implements UseCase<
  Input,
  EditLockLeaseOutput
> {
  constructor(
    private readonly editLockRepository: EditLockRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<EditLockLeaseOutput> {
    if (!input.sessionId) {
      throw new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_LOST);
    }

    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const lease = await this.editLockRepository.tryHeartbeat(
      buildEditLockKey(
        loggedUser.establishmentId,
        input.resourceType,
        input.resourceId,
      ),
      input.sessionId,
      input.active,
    );

    if (!lease) {
      throw new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_LOST);
    }

    return toEditLockLeaseOutput(lease);
  }
}
