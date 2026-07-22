import {
  EstablishmentQuery,
  FindAllOpeningHours,
} from '@/core/establishment/company/application/queries/establishment.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

export type FindAllOpeningHoursOutput = FindAllOutput<FindAllOpeningHours>;

export class FindOpeningHoursPaginatedUseCase implements UseCase<
  Input,
  FindAllOpeningHoursOutput
> {
  constructor(
    private readonly loggedUserService: LoggedUserService,
    private readonly weekdayQuery: EstablishmentQuery,
  ) {}

  async execute(): Promise<FindAllOpeningHoursOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const [openingHours, totalItems] =
      await this.weekdayQuery.findAllOpeningHours({
        establishmentId: loggedUser.establishmentId,
      });

    return FindAllOutputMapper.toOutput(openingHours, totalItems);
  }
}
