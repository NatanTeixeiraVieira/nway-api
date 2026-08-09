import {
  FindPublishedPage,
  PageQuery,
} from '@/core/personalization/page/application/queries/page.query';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
};

export type FindPublishedPagesOutput = FindPublishedPage[];

export class FindPublishedPagesUseCase implements UseCase<
  Input,
  FindPublishedPagesOutput
> {
  constructor(private readonly pageQuery: PageQuery) {}

  async execute({ establishmentId }: Input): Promise<FindPublishedPagesOutput> {
    return await this.pageQuery.findAllPublishedPagesByEstablishmentId(
      Id.ensure(establishmentId),
    );
  }
}
