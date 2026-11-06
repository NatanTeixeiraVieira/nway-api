import { CollaboratorErrorCodeApp } from '@/core/establishment/collaborator/application/error/code/collaborator-error-code-app';
import {
  CollaboratorOutput,
  CollaboratorOutputMapper,
} from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = void;

export type FindCollaboratorMeOutput = CollaboratorOutput & {
  establishmentName: string | null;
};

export class FindCollaboratorMeUseCase implements UseCase<
  Input,
  FindCollaboratorMeOutput
> {
  constructor(
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly collaboratorOutputMapper: CollaboratorOutputMapper,
  ) {}

  async execute(): Promise<FindCollaboratorMeOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const collaborator = await this.collaboratorRepository.findById(
      Id.ensure(loggedUser.id),
      loggedUser.establishmentId,
    );

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCodeApp.COLLABORATOR_NOT_FOUND);
    }

    const establishment =
      await this.establishmentQuery.findEstablishmentSettings(
        loggedUser.establishmentId,
      );

    return {
      ...this.collaboratorOutputMapper.toOutput(collaborator),
      establishmentName: establishment?.name ?? null,
    };
  }
}
