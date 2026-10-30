import { buildEditLockKey } from '@/core/establishment/edit-lock/application/services/build-edit-lock-key';
import {
  EditLockRepository,
  EditLockResourceType,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  resourceType: EditLockResourceType;
  resourceId?: string;
  sessionId?: string;
};

export class ReleaseEditLockUseCase implements UseCase<Input, void> {
  constructor(
    private readonly editLockRepository: EditLockRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    // Releasing is best-effort (fired on tab close); a lock this session
    // doesn't hold is simply left alone.
    if (!input.sessionId) return;

    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    await this.editLockRepository.release(
      buildEditLockKey(
        loggedUser.establishmentId,
        input.resourceType,
        input.resourceId,
      ),
      input.sessionId,
    );
  }
}
