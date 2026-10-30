import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import {
  EditLockHolderOutput,
  EditLockLeaseOutput,
  toEditLockHolderOutput,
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
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  resourceType: EditLockResourceType;
  resourceId?: string;
  sessionId?: string;
};

type Output =
  | ({ acquired: true } & EditLockLeaseOutput)
  | { acquired: false; holder: EditLockHolderOutput };

export class AcquireEditLockUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly editLockRepository: EditLockRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<Output> {
    if (!input.sessionId) {
      throw new BadRequestError(EditLockErrorCodeApp.INVALID_EDIT_SESSION);
    }

    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const key = buildEditLockKey(
      loggedUser.establishmentId,
      input.resourceType,
      input.resourceId,
    );
    const collaboratorId = Id.ensure(loggedUser.id);

    // The holder can let go between the failed acquire and the lookup, so
    // finding nobody there means the lock just became free: try once more.
    for (let attempt = 0; attempt < 2; attempt++) {
      const lease = await this.editLockRepository.tryAcquire(
        key,
        collaboratorId,
        input.sessionId,
      );

      if (lease) {
        return { acquired: true, ...toEditLockLeaseOutput(lease) };
      }

      const holder = await this.editLockRepository.findActiveHolder(key);

      if (holder) {
        return {
          acquired: false,
          holder: toEditLockHolderOutput(holder, loggedUser.id),
        };
      }
    }

    throw new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD);
  }
}
