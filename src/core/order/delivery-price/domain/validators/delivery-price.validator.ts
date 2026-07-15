import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import {
  ClassValidatorFields,
  Max,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class DeliveryPriceRules {
  @Min(0.1)
  @Max(1000)
  radiusKm: number;

  @Min(0.1)
  price: number;

  constructor(aggregate: DeliveryPrice) {
    Object.assign(this, aggregate);
  }
}

class DeliveryPriceValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: DeliveryPrice,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(
      notification,
      new DeliveryPriceRules(data),
      newFields,
    );
  }
}

export class DeliveryPriceValidatorFactory {
  static create() {
    return new DeliveryPriceValidator();
  }
}
