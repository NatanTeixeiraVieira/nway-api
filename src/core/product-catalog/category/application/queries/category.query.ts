import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindCategoriesPaginated = Pagination<{
  id: string;
  name: string;
  position: number;
}>;

export interface CategoryQuery {
  findCategoriesByEstablishmentIdPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindCategoriesPaginated>;
}
