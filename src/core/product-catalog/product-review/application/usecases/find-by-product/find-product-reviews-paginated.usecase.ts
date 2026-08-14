import {
  ProductReviewListItem,
  ProductReviewQuery,
  ReviewSortBy,
} from '@/core/product-catalog/product-review/application/queries/product-review.query';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
  sortBy?: ReviewSortBy;
  pagination: PaginationParams;
};

export class FindProductReviewsPaginatedUseCase implements UseCase<
  Input,
  Pagination<ProductReviewListItem>
> {
  constructor(private readonly productReviewQuery: ProductReviewQuery) {}

  async execute(input: Input): Promise<Pagination<ProductReviewListItem>> {
    return this.productReviewQuery.findByProductPaginated(
      Id.ensure(input.productId),
      input.sortBy,
      input.pagination,
    );
  }
}
