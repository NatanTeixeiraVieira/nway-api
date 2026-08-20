import { PRODUCT_MAX_IMAGES } from '@/core/product-catalog/product/domain/vos/image.vo';
import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { MAX_PRODUCT_PRICE } from '@/shared/domain/constants/limits';
import {
  ClassValidatorFields,
  IsPositive,
  Max,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

const MIN_RADIO_CUSTOM_FIELD_OPTIONS = 2;
const MAX_RADIO_CUSTOM_FIELD_OPTIONS = 5;

class ProductRules {
  name: string;
  description: string | null;
  @IsPositive()
  @Max(MAX_PRODUCT_PRICE)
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
    this.validateCustomFields(notification, data);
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
    if (data.images.length > PRODUCT_MAX_IMAGES) {
      notification.addError(
        ProductErrorCode.IMAGES_QUANTITY_EXCEEDED,
        'images',
      );
    }
  }

  private validateCustomFields(
    notification: Notification,
    data: Product,
  ): void {
    for (const field of data.customFields) {
      if (field.fieldType !== 'radio') continue;

      if (
        field.options.length < MIN_RADIO_CUSTOM_FIELD_OPTIONS ||
        field.options.length > MAX_RADIO_CUSTOM_FIELD_OPTIONS
      ) {
        notification.addError(
          ProductErrorCode.CUSTOM_FIELD_OPTIONS_QUANTITY_INVALID,
          'customFields',
        );
      }
    }
  }
}

export class ProductValidatorFactory {
  static create() {
    return new ProductValidator();
  }
}
