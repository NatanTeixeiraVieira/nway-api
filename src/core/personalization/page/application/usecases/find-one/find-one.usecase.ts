import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import {
  FindPage,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export type FindOneEstablishmentPageOutput = FindPage;

export class FindOneEstablishmentPageUseCase implements UseCase<
  Input,
  FindOneEstablishmentPageOutput
> {
  constructor(
    private readonly pageQuery: PageQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ id }: Input): Promise<FindOneEstablishmentPageOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const page = await this.pageQuery.findOneByIdAndEstablishmentId(
      Id.ensure(id),
      loggedUser.establishmentId,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    return page;
  }
}
