import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCustomerAddressDto {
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
