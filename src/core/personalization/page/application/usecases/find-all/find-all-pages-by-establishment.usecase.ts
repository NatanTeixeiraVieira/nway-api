import {
  EditLockEditor,
  EditLockQuery,
} from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  FindPages,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { toPageSlug } from '@/core/personalization/page/application/services/page-slug.util';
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

export type FindAllEstablishmentPagesOutput = FindAllOutput<
  FindPages & { slug: string; editingBy: EditLockEditor | null }
>;

export class FindAllEstablishmentPagesUseCase implements UseCase<
  Input,
  FindAllEstablishmentPagesOutput
> {
  constructor(
    private readonly pageQuery: PageQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly editLockQuery: EditLockQuery,
  ) {}

  async execute(): Promise<FindAllEstablishmentPagesOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const [pages, total] = await this.pageQuery.findAllPagesByEstablishmentId(
      loggedUser.establishmentId,
    );

    const editors = await this.editLockQuery.findActiveEditors(
      loggedUser.establishmentId,
      EditLockResourceTypes.PAGE,
      pages.map(({ id }) => id),
      loggedUser.id,
    );

    return FindAllOutputMapper.toOutput(
      pages.map((page) => ({
        ...page,
        slug: toPageSlug(page.title),
        editingBy: editors.get(page.id) ?? null,
      })),
      total,
    );
  }
}
