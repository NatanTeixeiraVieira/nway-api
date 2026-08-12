import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import {
  ClassValidatorFields,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class OrderRules {
  @Min(0)
  value: number;

  @Min(0)
  deliveryValue: number;

  @Min(0)
  finalValue: number;

  constructor(aggregate: Order) {
    Object.assign(this, aggregate);
  }
}

class OrderValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Order,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new OrderRules(data), newFields);
  }
}

export class OrderValidatorFactory {
  static create() {
    return new OrderValidator();
  }
}
