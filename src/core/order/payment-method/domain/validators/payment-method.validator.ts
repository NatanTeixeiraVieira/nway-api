import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import {
  ClassValidatorFields,
  MinLength,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class PaymentMethodRules {
  @MinLength(3)
  name: string;
  code: string | null;
  active: boolean;

  constructor(aggregate: PaymentMethod) {
    Object.assign(this, aggregate);
  }
}

class PaymentMethodValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: PaymentMethod,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(
      notification,
      new PaymentMethodRules(data),
      newFields,
    );
  }
}

export class PaymentMethodValidatorFactory {
  static create() {
    return new PaymentMethodValidator();
  }
}
