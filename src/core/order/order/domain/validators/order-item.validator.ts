import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import {
  ClassValidatorFields,
  IsNotEmpty,
  MaxLength,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class OrderItemRules {
  @IsNotEmpty()
  @MaxLength(250)
  productName: string;

  @Min(1)
  quantity: number;

  @Min(0)
  unitPrice: number;

  @Min(0)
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
