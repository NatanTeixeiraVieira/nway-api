import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import {
  CreateRepository,
  DeleteRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface ProductReviewRepository
  extends
    CreateRepository<ProductReview>,
    UpdateRepository<ProductReview>,
    DeleteRepository<ProductReview> {
  findById(id: Id, customerId: Id): Promise<ProductReview | null>;
  findByCustomerAndProduct(
    customerId: Id,
    productId: Id,
  ): Promise<ProductReview | null>;
}
