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

export type FindCategoryProducts = {
  id: string;
  name: string;
  description: string | null;
  imagesQuantity: number;
  price: number;
  mainImagePath: string;
  active: boolean;
  potision: number;
};

export type FindPublicCategory = {
  id: string;
  name: string;
};

export interface CategoryQuery {
  findCategoriesByEstablishmentIdPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindCategoriesPaginated>;

  findProductsByEstablishmentIdAndCategoryId(
    establishmentId: Id,
    categoryId: Id,
  ): Promise<[FindCategoryProducts[], number]>;

  findPublicByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPublicCategory[]>;
}
