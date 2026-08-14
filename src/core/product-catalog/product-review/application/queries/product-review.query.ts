import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type ReviewSortBy = 'rating_desc' | 'rating_asc' | 'recent' | 'oldest';

export type ProductReviewListItem = {
  id: string;
  customerName: string;
  rating: number;
  createdAt: Date;
};

export type RatingSummary = {
  averageRating: number;
  reviewCount: number;
};

export interface ProductReviewQuery {
  findByProductPaginated(
    productId: Id,
    sortBy: ReviewSortBy | undefined,
    pagination: PaginationParams,
  ): Promise<Pagination<ProductReviewListItem>>;

  findRatingSummaries(productIds: Id[]): Promise<Map<string, RatingSummary>>;

  isEligibleToReview(customerId: Id, productId: Id): Promise<boolean>;
}
