import { ProductReviewValidatorFactory } from '@/core/product-catalog/product-review/domain/validators/product-review.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type ProductReviewAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

export type ProductReviewProps = {
  customerId: Id;
  productId: Id;
  rating: number;
};

type ProductReviewCreateCommand = {
  customerId: Id;
  productId: Id;
  rating: number;
};

export interface ProductReview extends ProductReviewProps {}

export class ProductReview extends AggregateRoot<
  ProductReviewProps,
  ProductReviewAudit
> {
  static create(props: ProductReviewCreateCommand): ProductReview {
    return new ProductReview({
      customerId: props.customerId,
      productId: props.productId,
      rating: props.rating,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      },
    });
  }

  updateRating(rating: number): void {
    this.props.rating = rating;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  delete(): void {
    this.props.audit!.deletedAt = new Date();
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = ProductReviewValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('customerId');
    this.copyErrors('productId');
  }

  private copyErrors(key: NotifiableKeys<ProductReviewProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
