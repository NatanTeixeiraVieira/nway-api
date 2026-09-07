import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindProductByIdCustomField = {
  id: string;
  label: string;
  fieldType: CustomFieldType;
  required: boolean;
  displayOrder: number;
  options: {
    id: string;
    label: string;
    displayOrder: number;
  }[];
};

export type FindProductsPaginated = Pagination<{
  id: string;
  name: string;
  description: string | null;
  imagesQuantity: number;
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionShowOriginal: boolean;
  promotionActive: boolean;
  promotionStartAt: Date | null;
  promotionEndAt: Date | null;
  mainImagePath: string;
  active: boolean;
  categories: {
    id: string;
    name: string;
  }[];
}>;

export type FindProductById = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionShowOriginal: boolean;
  promotionActive: boolean;
  promotionStartAt: Date | null;
  promotionEndAt: Date | null;
  active: boolean;
  canBeReviewed: boolean;
  images: {
    id: string;
    imagePath: string;
    position: number;
  }[];
  categories: {
    id: string;
    name: string;
  }[];
  customFields: FindProductByIdCustomField[];
};

export type FindProductImageByIds = {
  id: string;
  imagePath: string;
  position: number;
}[];

export type SearchPublishedProductsOptions = {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price_asc' | 'price_desc';
};

export type SearchPublishedProductsItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionShowOriginal: boolean;
  promotionActive: boolean;
  promotionStartAt: Date | null;
  promotionEndAt: Date | null;
  mainImagePath: string;
  canBeReviewed: boolean;
  categories: {
    id: string;
    name: string;
  }[];
};

export type FindPriceRange = {
  min: number;
  max: number;
};

export type FindRelatedProductsOptions = {
  excludeProductId: string;
  categoryIds: string[];
  limit: number;
};

export type FindProductsByEstablishmentPaginatedFilters = {
  search?: string;
  categoryId?: string;
  active?: boolean;
};

export interface ProductQuery {
  findProductsByEstablishmentPaginated(
    establishmentId: Id,
    params: PaginationParams,
    filters?: FindProductsByEstablishmentPaginatedFilters,
  ): Promise<FindProductsPaginated>;

  findProductByEstablishmentAndId(
    establishmentId: Id,
    id: Id,
  ): Promise<FindProductById | null>;

  findProductImageByIds(
    establishmentId: Id,
    ids: Id[],
  ): Promise<FindProductImageByIds | null>;

  searchPublishedProducts(
    establishmentId: Id,
    options: SearchPublishedProductsOptions,
    pagination: PaginationParams,
  ): Promise<Pagination<SearchPublishedProductsItem>>;

  findPriceRangeByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPriceRange | null>;

  findRelatedProducts(
    establishmentId: Id,
    options: FindRelatedProductsOptions,
  ): Promise<SearchPublishedProductsItem[]>;
}
