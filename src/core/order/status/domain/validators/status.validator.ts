import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import {
  ClassValidatorFields,
  MaxLength,
  MinLength,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class StatusRules {
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @MinLength(3)
  @MaxLength(1000)
  description: string;
  allowCancellation: boolean;

  constructor(aggregate: Status) {
    Object.assign(this, aggregate);
  }
}

class StatusValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Status,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new StatusRules(data), newFields);
  }
}

export class StatusValidatorFactory {
  static create() {
    return new StatusValidator();
  }
}
