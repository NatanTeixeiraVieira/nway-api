import {
  CategoryQuery,
  FindPublicCategory,
} from '@/core/product-catalog/category/application/queries/category.query';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
};

export type FindPublicCategoriesOutput = FindPublicCategory[];

export class FindPublicCategoriesUseCase implements UseCase<
  Input,
  FindPublicCategoriesOutput
> {
  constructor(private readonly categoryQuery: CategoryQuery) {}

  async execute({
    establishmentId,
  }: Input): Promise<FindPublicCategoriesOutput> {
    return await this.categoryQuery.findPublicByEstablishmentId(
      Id.ensure(establishmentId),
    );
  }
}
