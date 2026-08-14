import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

export function ProductReviewDataBuilder(
  props?: Partial<Omit<ProductReview, 'id'> & { id: string }>,
): ProductReview {
  return new ProductReview({
    customerId: Id.ensure(),
    productId: Id.ensure(),
    rating: 5,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    },
    ...props,
  });
}
