import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import {
  MAX_DELIVERY_PRICE,
  MAX_DELIVERY_RADIUS_KM,
} from '@/core/order/delivery-price/domain/constants/limits';
import {
  ClassValidatorFields,
  IsNumber,
  Max,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class DeliveryPriceRules {
  // radius_km is numeric(5,1): a third decimal would be silently rounded,
  // and the UNIQUE constraint is on the rounded value.
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0.1)
  @Max(MAX_DELIVERY_RADIUS_KM)
  radiusKm: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  @Max(MAX_DELIVERY_PRICE)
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
