import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateCustomerProfileDto {
  @ApiProperty({ description: 'Customer name' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Customer email' })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email: string;

  @ApiPropertyOptional({
    description: 'Customer phone number (with country code, numbers only)',
    example: '5511987654321',
    maxLength: 13,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(13)
  phoneNumber: string | null;

  @ApiPropertyOptional({
    description:
      'Customer CPF (numbers only). Can only be set once — ignored if the customer already has one',
    example: '12345678900',
    maxLength: 11,
  })
  @IsOptional()
  @IsString()
  @MaxLength(11)
  cpf?: string;
}
