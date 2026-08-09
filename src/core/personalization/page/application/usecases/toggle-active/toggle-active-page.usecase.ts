import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  isActive: boolean;
};

export class TogglePageActiveUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly pageRepository: PageRepository,
    private readonly pageContentService: PageContentService,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const page = await this.pageRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    if (input.isActive) {
      const content = await this.pageContentService.findByContentId(
        page.contentId,
      );

      if (!content || Object.keys(content).length === 0) {
        throw new BadRequestError(PageErrorCodeApp.PAGE_CONTENT_EMPTY);
      }
    }

    page.setActive({
      isActive: input.isActive,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (page.hasErrors()) {
      throw new EntityValidationError(page.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.pageRepository.update(page);
    });
  }
}
