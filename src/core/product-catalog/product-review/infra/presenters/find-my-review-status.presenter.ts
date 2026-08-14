import { FindMyReviewStatusOutput } from '@/core/product-catalog/product-review/application/usecases/find-my-status/find-my-review-status.usecase';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class MyReviewPresenter {
  @ApiProperty({ description: 'Product review ID' })
  readonly id: string;

  @ApiProperty({ description: 'Rating from 1 to 5 stars' })
  readonly rating: number;

  constructor(review: NonNullable<FindMyReviewStatusOutput['review']>) {
    this.id = review.id;
    this.rating = review.rating;
  }
}

export class FindMyReviewStatusPresenter {
  @ApiPropertyOptional({
    description:
      'The logged customer own review for this product, null if none',
    nullable: true,
  })
  readonly review: MyReviewPresenter | null;

  @ApiProperty({
    description:
      'Whether the logged customer is eligible to create a new review for this product (always false when a review already exists)',
  })
  readonly eligible: boolean;

  constructor(output: FindMyReviewStatusOutput) {
    this.review = output.review ? new MyReviewPresenter(output.review) : null;
    this.eligible = output.eligible;
  }
}
