import {
  CollaboratorQuery,
  FindCollaboratorsPaginated,
} from '@/core/establishment/collaborator/application/queries/collaborator.query';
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

type Output = FindCollaboratorsPaginated;

export class FindCollaboratorsPaginatedUseCase implements UseCase<
  Input,
  Output
> {
  constructor(
    private readonly collaboratorQuery: CollaboratorQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return await this.collaboratorQuery.findAllCollaboratorsByEstablishmentId(
      loggedUser?.establishmentId,
      pagination,
    );
  }
}
