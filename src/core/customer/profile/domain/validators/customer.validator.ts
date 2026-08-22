import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import {
  ClassValidatorFields,
  IsBoolean,
  IsDate,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

// `emailVerified`, `emailVerificationToken` (validated as a JWT) and
// `emailVerificationExpiresAt` used to be declared here. None of them exists
// on the Customer aggregate or on the `customers` table - they belong to
// Collaborator - so the rules never ran against anything.
class CustomerRules {
  // Bounds mirror RegisterCustomerDto/UpdateCustomerProfileDto. The domain
  // had no rule for `name` at all, so anything constructing a Customer
  // outside the HTTP layer was unbounded.
  //
  // Keeping real rules here also matters mechanically: class-validator 0.14
  // rejects an object whose class carries no metadata at all, so a rules
  // class with every decorator stripped fails every validation.
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @IsBoolean()
  active: boolean;

  @IsOptional()
  @IsString()
  resetPasswordToken: string | null;

  @IsDate()
  @IsOptional()
  resetPasswordTokenCreatedAt: Date | null;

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
