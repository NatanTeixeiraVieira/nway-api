import { ProductReviewOutput } from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { ApiProperty } from '@nestjs/swagger';

export class ProductReviewPresenter {
  @ApiProperty({ description: 'Product review ID' })
  readonly id: string;

  @ApiProperty({ description: 'Rating from 1 to 5 stars' })
  readonly rating: number;

  @ApiProperty({ description: 'Creation date' })
  readonly createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  readonly updatedAt: Date;

  constructor(output: ProductReviewOutput) {
    this.id = output.id.value;
    this.rating = output.rating;
    this.createdAt = output.audit!.createdAt;
    this.updatedAt = output.audit!.updatedAt;
  }
}
