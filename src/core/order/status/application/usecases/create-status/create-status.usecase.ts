import { StatusErrorCodeApp } from '@/core/order/status/application/error/code/status-error-code-app';
import {
  StatusOutput,
  StatusOutputMapper,
} from '@/core/order/status/application/outputs/status.output';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
  description: string;
  color: string;
  allowCancellation: boolean;
};

export class CreateStatusUseCase implements UseCase<Input, StatusOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly statusOutputMapper: StatusOutputMapper,
  ) {}

  async execute(input: Input): Promise<StatusOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const statusExists =
      await this.statusRepository.existsByNameAndEstablishmentId(
        input.name,
        loggedUser.establishmentId,
      );

    if (statusExists) {
      throw new ConflictError(StatusErrorCodeApp.STATUS_ALREADY_EXISTS);
    }

    const status = Status.create({
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      name: input.name,
      allowCancellation: input.allowCancellation,
      color: input.color,
      description: input.description,
    });

    if (status.hasErrors()) {
      throw new EntityValidationError(status.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.statusRepository.create(status);
    });

    return this.statusOutputMapper.toOutput(status);
  }
}
