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
  @IsBoolean()
  @IsNotEmpty()
  active: boolean;
}
