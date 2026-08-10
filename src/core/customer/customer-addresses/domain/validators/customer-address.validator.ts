import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { ClassValidatorFields } from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CustomerAddressRules {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  street: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  streetNumber: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  complement: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  neighborhood: string | null;

  @IsBoolean()
  isDefault: boolean;

  constructor(aggregate: CustomerAddress) {
    Object.assign(this, aggregate);
  }
}

export class CustomerAddressValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(
      notification,
      new CustomerAddressRules(data),
      newFields,
    );
  }
}

export class CustomerAddressValidatorFactory {
  static create() {
    return new CustomerAddressValidator();
  }
}
