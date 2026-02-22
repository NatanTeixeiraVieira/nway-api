import {
  CategoryQuery,
  FindCategoriesPaginated,
} from '@/core/product/category/application/queries/category.query';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

type Output = FindCategoriesPaginated;

export class FindCategoriesPaginatedUseCase implements UseCase<Input, Output> {
  constructor(private readonly categoryQuery: CategoryQuery) {}

  async execute(): Promise<Output> {
    return await this.categoryQuery.findCategoriesPaginated();
  }
}
