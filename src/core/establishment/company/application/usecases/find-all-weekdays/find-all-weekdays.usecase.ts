import {
  EstablishmentQuery,
  FindWeekday,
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

export type FindAllWeekdaysOutput = FindAllOutput<FindWeekday>;

export class FindWeekdaysPaginatedUseCase implements UseCase<
  Input,
  FindAllWeekdaysOutput
> {
  constructor(
    private readonly loggedUserService: LoggedUserService,
    private readonly weekdayQuery: EstablishmentQuery,
  ) {}

  async execute(): Promise<FindAllWeekdaysOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );
    console.log(
      '🚀 ~ FindWeekdaysPaginatedUseCase ~ execute ~ loggedUser:',
      loggedUser,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const [weekdays, totalItems] = await this.weekdayQuery.findWeekdays();

    return FindAllOutputMapper.toOutput(weekdays, totalItems);
  }
}
