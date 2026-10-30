import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import {
  Content,
  PageContentService,
} from '@/core/personalization/page/application/services/page-content.service';
import { PageContentSanitizer } from '@/core/personalization/page/application/services/page-content-sanitizer.service';
import { toPageSlug } from '@/core/personalization/page/application/services/page-slug.util';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  content: Content;
  editSessionId?: string;
};

export class UpdatePageUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly pageRepository: PageRepository,
    private readonly pageContentService: PageContentService,
    private readonly pageContentSanitizer: PageContentSanitizer,
    private readonly loggedUserService: LoggedUserService,
    private readonly assertEditLockService: AssertEditLockService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    await this.assertEditLockService.assertHeld({
      resourceType: EditLockResourceTypes.PAGE,
      resourceId: input.id,
      sessionId: input.editSessionId,
    });

    const page = await this.pageRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    const content = this.pageContentSanitizer.sanitize(input.content);

    const { name, title } = this.pageContentService.findMainInfos(content);

    if (!name) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_NAME);
    }

    if (!title) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_TITLE);
    }

    // The editor rewrites the title on every save, and the public slug is
    // derived from it — without this check two published pages of the same
    // establishment can resolve to the same URL.
    const slug = toPageSlug(name);

    if (!slug) {
      throw new BadRequestError(PageErrorCodeApp.INVALID_NAME);
    }

    const slugTaken = await this.pageRepository.existsBySlugAndEstablishmentId(
      slug,
      loggedUser.establishmentId,
      page.id,
    );

    if (slugTaken) {
      throw new ConflictError(PageErrorCodeApp.PAGE_NAME_ALREADY_EXISTS);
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
      await this.pageRepository.update(page);
      await this.pageContentService.update(page.contentId, content);
    });
  }
}
