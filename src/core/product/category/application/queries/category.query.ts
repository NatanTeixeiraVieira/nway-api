import { Pagination } from '@/shared/application/outputs/pagination';

export type FindCategoriesPaginated = Pagination<{
  id: string;
  name: string;
  position: number;
}>;

export interface CategoryQuery {
  findCategoriesPaginated(): Promise<FindCategoriesPaginated>;
}
