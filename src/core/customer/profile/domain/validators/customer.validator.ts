import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import {
  ClassValidatorFields,
  IsDate,
  IsJWT,
  IsOptional,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class CustomerRules {
  name: string;

  active: boolean;

  @IsOptional()
  emailVerified: Date | null;

  @IsJWT()
  @IsOptional()
  emailVerificationToken: string | null;

  @IsDate()
  @IsOptional()
  emailVerificationExpiresAt: Date | null;

  constructor(aggregate: Customer) {
    Object.assign(this, aggregate);
  }
}

class CustomerValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Customer,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new CustomerRules(data), newFields);
  }
}

export class CustomerValidatorFactory {
  static create() {
    return new CustomerValidator();
  }
}
