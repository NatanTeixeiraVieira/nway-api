import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CheckEmailDto {
  @ApiProperty({
    description: 'Email to check',
    example: 'test@email.com',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  readonly email: string;

  @ApiProperty({
    description: 'code sent to email',
    example: '123456',
    maxLength: 6,
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6}$/)
  readonly checkEmailCode: string;
}
