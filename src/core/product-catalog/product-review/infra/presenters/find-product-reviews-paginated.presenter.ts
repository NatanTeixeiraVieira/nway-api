import { ProductReviewListItem } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { Pagination } from '@/shared/application/outputs/pagination';
import { ApiProperty } from '@nestjs/swagger';

class ProductReviewListItemPresenter {
  @ApiProperty({ description: 'Product review ID' })
  readonly id: string;

  @ApiProperty({ description: 'Customer name' })
  readonly customerName: string;

  @ApiProperty({ description: 'Rating from 1 to 5 stars' })
  readonly rating: number;

  @ApiProperty({ description: 'Creation date' })
  readonly createdAt: Date;

  constructor(item: ProductReviewListItem) {
    this.id = item.id;
    this.customerName = item.customerName;
    this.rating = item.rating;
    this.createdAt = item.createdAt;
  }
}

export class FindProductReviewsPaginatedPresenter extends PaginationPresenter<
  ProductReviewListItemPresenter,
  Pagination<ProductReviewListItem>
> {
  constructor(output: Pagination<ProductReviewListItem>) {
    super(output, ProductReviewListItemPresenter);
  }
}
