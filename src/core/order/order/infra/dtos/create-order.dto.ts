import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class CreateOrderNewAddressDto {
  @ApiProperty({ description: 'Address name', example: 'Casa' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Postal code (numbers only)', maxLength: 8 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  postalCode: string;

  @ApiProperty({ description: 'Street' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  street: string;

  @ApiPropertyOptional({ description: 'Street number', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  streetNumber: string | null;

  @ApiPropertyOptional({ description: 'Complement', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  complement: string | null;

  @ApiPropertyOptional({ description: 'Neighborhood', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  neighborhood: string | null;

  @ApiProperty({ description: 'City ID' })
  @IsUUID()
  @IsNotEmpty()
  cityId: string;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'Establishment payment method ID' })
  @IsUUID()
  @IsNotEmpty()
  establishmentPaymentMethodId: string;

  @ApiPropertyOptional({
    description:
      'Delivery address to use for this order, required only when the customer has no default address yet',
    type: CreateOrderNewAddressDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateOrderNewAddressDto)
  newAddress?: CreateOrderNewAddressDto;
}
