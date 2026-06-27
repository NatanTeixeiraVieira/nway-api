import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export class DeletePageUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly pageRepository: PageRepository,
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

    const page = await this.pageRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    page.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (page.hasErrors()) {
      throw new EntityValidationError(page.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.pageRepository.delete(page);
    });
  }
}
