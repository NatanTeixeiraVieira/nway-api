import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { ProductReviewSchema } from '@/core/product-catalog/product-review/infra/database/typeorm/schemas/product-review.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class ProductReviewTypeOrmRepositoryMapper {
  static toEntity(schema: ProductReviewSchema): ProductReview {
    return new ProductReview({
      id: schema.id,
      customerId: Id.ensure(schema.customerId),
      productId: Id.ensure(schema.productId),
      rating: schema.rating,
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
      },
    });
  }

  static toSchema(aggregate: ProductReview): ProductReviewSchema {
    return new ProductReviewSchema({
      id: aggregate.id.value,
      customerId: aggregate.customerId.value,
      productId: aggregate.productId.value,
      rating: aggregate.rating,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
    });
  }
}
