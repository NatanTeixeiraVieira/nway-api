import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { MAX_MONETARY_VALUE } from '@/shared/domain/constants/limits';
import {
  ClassValidatorFields,
  Max,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class OrderRules {
  // These are computed server-side, so the ceiling is a guard rail: without
  // it an overflow reaches the numeric(10,2) column and surfaces as a 500.
  @Min(0)
  @Max(MAX_MONETARY_VALUE)
  value: number;

  @Min(0)
  @Max(MAX_MONETARY_VALUE)
  deliveryValue: number;

  @Min(0)
  @Max(MAX_MONETARY_VALUE)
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
