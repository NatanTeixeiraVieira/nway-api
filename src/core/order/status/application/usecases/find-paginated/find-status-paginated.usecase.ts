import {
  FindStatusesPaginated,
  StatusQuery,
} from '@/core/order/status/application/queries/status.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  pagination: PaginationParams;
};

type Output = FindStatusesPaginated;

export class FindStatusesPaginatedUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly statusQuery: StatusQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return await this.statusQuery.findStatusesByEstablishmentIdPaginated(
      loggedUser?.establishmentId,
      pagination,
    );
  }
}
