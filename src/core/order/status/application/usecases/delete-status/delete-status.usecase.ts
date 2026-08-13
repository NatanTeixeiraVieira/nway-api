import { StatusErrorCodeApp } from '@/core/order/status/application/error/code/status-error-code-app';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export class DeleteStatusUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const status = await this.statusRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!status) {
      throw new NotFoundError(StatusErrorCodeApp.STATUS_NOT_FOUND);
    }

    if (status.isSystem) {
      throw new ConflictError(
        StatusErrorCodeApp.SYSTEM_STATUS_CANNOT_BE_DELETED,
      );
    }

    if (status.isFinal) {
      throw new ConflictError(
        StatusErrorCodeApp.FINAL_STATUS_CANNOT_BE_DELETED,
      );
    }

    status.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (status.hasErrors()) {
      throw new EntityValidationError(status.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.statusRepository.delete(status);
    });
  }
}
