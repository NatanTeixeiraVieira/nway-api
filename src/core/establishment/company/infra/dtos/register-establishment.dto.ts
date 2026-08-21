import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterEstablishmentDto {
  @ApiProperty({
    description: 'Establishment postal code (numbers only)',
    example: '01001000',
    minLength: 8,
    maxLength: 8,
  })
  @IsString()
  @IsNotEmpty()
  @Length(8, 8)
  @Matches(/^\d{8}$/)
  readonly postalCode: string;

  @ApiProperty({
    description: 'Establishment neighborhood',
    example: 'Downtown',
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  readonly neighborhood: string;

  @ApiProperty({
    description: 'Street or avenue name',
    example: 'Paulista Avenue',
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  readonly street: string;

  @ApiProperty({
    description: 'Street number',
    example: '1000',
    maxLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  readonly streetNumber: string;

  @ApiPropertyOptional({
    description: 'Address complement',
    example: 'Suite 1203',
    maxLength: 150,
  })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  readonly complement?: string;

  @ApiProperty({
    description: 'Responsible person full name',
    example: 'John Doe',
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  readonly responsibleName: string;

  @ApiProperty({
    description: 'Responsible person CPF (numbers only)',
    example: '12345678901',
    minLength: 11,
    maxLength: 11,
  })
  @IsString()
  @IsNotEmpty()
  @Length(11, 11)
  @Matches(/^\d{11}$/)
  readonly responsibleCpf: string;

  @ApiProperty({
    description: 'Responsible person phone number',
    example: '5511999999999',
    maxLength: 13,
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^55\d{10,11}$/)
  readonly responsiblePhoneNumber: string;

  @ApiProperty({
    description: 'Establishment CNPJ (numbers only)',
    example: '12345678000199',
    maxLength: 14,
  })
  @IsString()
  @IsNotEmpty()
  @Length(14, 14)
  @Matches(/^\d{14}$/)
  readonly cnpj: string;

  @ApiProperty({
    description: 'Establishment trade name',
    example: 'Central Barbershop',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  readonly establishmentName: string;

  @ApiProperty({
    description: 'Establishment phone number',
    example: '1133334444',
    maxLength: 13,
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^55\d{10,11}$/)
  readonly establishmentPhoneNumber: string;

  @ApiProperty({
    description: 'Unique establishment slug',
    example: 'central-barbershop',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  readonly slug: string;

  @ApiProperty({
    description: 'Establishment login email',
    example: 'contact@centralbarbershop.com',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  readonly email: string;

  @ApiProperty({
    description: 'Access password',
    example: 'StrongPassword123',
    minLength: 8,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  readonly password: string;
}
