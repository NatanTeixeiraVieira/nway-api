import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import {
  Content,
  PageContentService,
} from '@/core/personalization/page/application/services/page-content.service';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  content: Content;
};

export class UpdatePageUseCase implements UseCase<Input, void> {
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

    const page = await this.pageRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    const { name, title } = this.pageContentService.findMainInfos(
      input.content,
    );

    if (!name) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_NAME);
    }

    if (!title) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_TITLE);
    }

    page.update({
      menuLabel: title,
      title: name,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (page.hasErrors()) {
      throw new EntityValidationError(page.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.pageContentService.validate(input.content);
      await this.pageRepository.update(page);
      await this.pageContentService.update(page.contentId, input.content);
    });
  }
}
