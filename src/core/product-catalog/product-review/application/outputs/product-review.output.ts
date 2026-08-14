import {
  ProductReview,
  ProductReviewAudit,
  ProductReviewProps,
} from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type ProductReviewOutput = ProductReviewProps &
  EntityProps<ProductReviewAudit>;

export class ProductReviewOutputMapper extends OutputMapper<
  ProductReview,
  ProductReviewOutput
> {}
