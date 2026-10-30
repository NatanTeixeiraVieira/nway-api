import {
  EditLockHolderOutput,
  toEditLockHolderOutput,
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
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  resourceType: EditLockResourceType;
  resourceId?: string;
  sessionId?: string;
};

type Output = {
  holder: EditLockHolderOutput | null;
};

export class FindEditLockHolderUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly editLockRepository: EditLockRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<Output> {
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

    // The asking tab's own lock is not "someone else editing".
    if (!holder || holder.sessionId === input.sessionId) {
      return { holder: null };
    }

    return { holder: toEditLockHolderOutput(holder, loggedUser.id) };
  }
}
