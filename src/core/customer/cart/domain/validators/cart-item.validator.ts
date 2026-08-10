import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import {
  ClassValidatorFields,
  IsInt,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class CartItemRules {
  @IsInt()
  @Min(1)
  quantity: number;

  constructor(aggregate: CartItem) {
    Object.assign(this, aggregate);
  }
}

class CartItemValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new CartItemRules(data), newFields);
  }
}

export class CartItemValidatorFactory {
  static create() {
    return new CartItemValidator();
  }
}
