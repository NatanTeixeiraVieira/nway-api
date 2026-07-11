import { StatusErrorCodeApp } from '@/core/order/status/application/error/code/status-error-code-app';
import {
  StatusOutput,
  StatusOutputMapper,
} from '@/core/order/status/application/outputs/status.output';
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
  name: string;
  description: string;
  color: string;
  allowCancellation: boolean;
};

export class UpdateStatusUseCase implements UseCase<Input, StatusOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly statusOutputMapper: StatusOutputMapper,
  ) {}

  async execute(input: Input): Promise<StatusOutput> {
    const loggedUser = this.getLoggedUser();

    const id = Id.ensure(input.id);

    await this.validateStatusExists(input.name, loggedUser.establishmentId, id);

    const status = await this.statusRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!status) {
      throw new NotFoundError(StatusErrorCodeApp.STATUS_NOT_FOUND);
    }

    status.update({
      name: input.name,
      allowCancellation: input.allowCancellation,
      color: input.color,
      description: input.description,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (status.hasErrors()) {
      throw new EntityValidationError(status.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.statusRepository.update(status);
    });

    return this.statusOutputMapper.toOutput(status);
  }

  private getLoggedUser() {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return loggedUser;
  }

  private async validateStatusExists(
    name: string,
    establishmentId: Id,
    excludeId: Id,
  ) {
    const statusExists =
      await this.statusRepository.existsByNameAndEstablishmentId(
        name,
        establishmentId,
        excludeId,
      );

    if (statusExists) {
      throw new ConflictError(StatusErrorCodeApp.STATUS_NAME_ALREADY_EXISTS);
    }
  }
}
