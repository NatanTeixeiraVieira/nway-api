import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import {
  FindPage,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
  pageSlug: string;
};

export type FindPublishedPageBySlugOutput = FindPage;

export class FindPublishedPageBySlugUseCase implements UseCase<
  Input,
  FindPublishedPageBySlugOutput
> {
  constructor(private readonly pageQuery: PageQuery) {}

  async execute({
    establishmentId,
    pageSlug,
  }: Input): Promise<FindPublishedPageBySlugOutput> {
    const page = await this.pageQuery.findOnePublishedByEstablishmentIdAndSlug(
      Id.ensure(establishmentId),
      pageSlug,
    );

    if (!page) {
      throw new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND);
    }

    return page;
  }
}
