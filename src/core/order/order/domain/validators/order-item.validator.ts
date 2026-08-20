import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import {
  MAX_ITEM_QUANTITY,
  MAX_MONETARY_VALUE,
} from '@/shared/domain/constants/limits';
import {
  ClassValidatorFields,
  IsNotEmpty,
  Max,
  MaxLength,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class OrderItemRules {
  @IsNotEmpty()
  @MaxLength(250)
  productName: string;

  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity: number;

  @Min(0)
  @Max(MAX_MONETARY_VALUE)
  unitPrice: number;

  // quantity x unitPrice lands here; unbounded, it overflows numeric(10,2)
  // long before `integer` runs out on the quantity side.
  @Min(0)
  @Max(MAX_MONETARY_VALUE)
  totalValue: number;

  constructor(aggregate: OrderItem) {
    Object.assign(this, aggregate);
  }
}

class OrderItemValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: OrderItem,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new OrderItemRules(data), newFields);
  }
}

export class OrderItemValidatorFactory {
  static create() {
    return new OrderItemValidator();
  }
}
