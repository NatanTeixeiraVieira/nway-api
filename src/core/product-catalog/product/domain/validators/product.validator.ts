import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import {
  ClassValidatorFields,
  IsPositive,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

const MAX_IMAGES_QUANTITY = 8;

class ProductRules {
  name: string;
  description: string | null;
  @IsPositive()
  price: number;
  active: boolean;
  canBeReviewed: boolean;

  constructor(aggregate: Product) {
    const { name, description, price, active, canBeReviewed } = aggregate;

    Object.assign(this, {
      name,
      description,
      price,
      active,
      canBeReviewed,
    });
  }
}

class ProductValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Product,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    this.validateImagesQuantity(notification, data);
    this.validatePromotionValue(notification, data);
    return super.validate(notification, new ProductRules(data), newFields);
  }

  private validatePromotionValue(
    notification: Notification,
    data: Product,
  ): void {
    if (
      data.promotion &&
      data.promotion.type === 'value' &&
      data.promotion.value > data.price
    ) {
      notification.addError(
        ProductErrorCode.INVALID_PROMOTION_VALUE,
        'promotion',
      );
    }
  }

  private validateImagesQuantity(
    notification: Notification,
    data: Product,
  ): void {
    if (data.images.length > MAX_IMAGES_QUANTITY) {
      notification.addError(
        ProductErrorCode.IMAGES_QUANTITY_EXCEEDED,
        'images',
      );
    }
  }
}

export class ProductValidatorFactory {
  static create() {
    return new ProductValidator();
  }
}
