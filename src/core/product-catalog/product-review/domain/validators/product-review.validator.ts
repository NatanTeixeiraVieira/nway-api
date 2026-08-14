import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import {
  ClassValidatorFields,
  IsInt,
  Max,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class ProductReviewRules {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  constructor(aggregate: ProductReview) {
    Object.assign(this, aggregate);
  }
}

class ProductReviewValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(
      notification,
      new ProductReviewRules(data),
      newFields,
    );
  }
}

export class ProductReviewValidatorFactory {
  static create() {
    return new ProductReviewValidator();
  }
}
