import { AtLeastOneOf } from '@/shared/infra/dtos/at-least-one.validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class ChangePaymentMethodActivationDto {
  @ApiProperty({ description: 'Establishment payment method ID' })
  @IsUUID()
  @IsOptional()
  id?: string;

  @ApiProperty({ description: 'Payment method default ID' })
  @IsUUID()
  @IsOptional()
  paymentMethodDefaultId?: string;

  @ApiProperty({ description: 'Payment Method name' })
  // Anchored here because `active` is always present: on an @IsOptional
  // property class-validator skips every rule when the value is absent,
  // which is the exact case this needs to catch.
  @AtLeastOneOf(['id', 'paymentMethodDefaultId'])
  @IsBoolean()
  @IsNotEmpty()
  active: boolean;
}
