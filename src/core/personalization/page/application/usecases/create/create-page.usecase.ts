import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import {
  PageOutput,
  PageOutputMapper,
} from '@/core/personalization/page/application/outputs/page.output';
import {
  Content,
  PageContentService,
} from '@/core/personalization/page/application/services/page-content.service';
import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  CollaboratorContext,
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
  title: string;
  menuLabel: string;
  // templateCode: string | null;
  content: Content;
};

export class CreatePageUseCase implements UseCase<Input, PageOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly pageRepository: PageRepository,
    private readonly pageContentService: PageContentService,
    private readonly loggedUserService: LoggedUserService,
    private readonly pageOutputMapper: PageOutputMapper,
  ) {}

  async execute(input: Input): Promise<PageOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    await this.validatePageExistsAndLoggedUser(loggedUser, input.menuLabel);

    const page = await this.createPage(input, loggedUser);

    return this.pageOutputMapper.toOutput(page);
  }

  private async validatePageExistsAndLoggedUser(
    loggedUser: CollaboratorContext,
    menuLabel: string,
  ): Promise<void> {
    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const pageExists =
      await this.pageRepository.existsByLabelAndEstablishmentId(
        menuLabel,
        loggedUser.establishmentId,
      );

    if (pageExists) {
      throw new ConflictError(PageErrorCodeApp.PAGE_ALREADY_EXISTS);
    }
  }

  private async createPage(
    input: Input,
    loggedUser: CollaboratorContext,
  ): Promise<Page> {
    const lastPage =
      await this.pageRepository.findLastPositionByEstablishmentId(
        loggedUser.establishmentId,
      );

    const contentId = Id.ensure();

    await this.pageContentService.validate(input.content);

    const page = Page.create({
      title: input.title,
      menuLabel: input.menuLabel,
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      lastPosition: lastPage?.menuPosition ?? null,
      contentId,
    });

    if (page.hasErrors()) {
      throw new EntityValidationError(page.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.pageContentService.save(input.content);
      await this.pageRepository.create(page);
    });

    return page;
  }
}
