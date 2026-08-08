import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CustomerLoginDto {
  @ApiProperty({
    description: 'Customer collaborator email, used in login',
  })
  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @ApiProperty({
    description: 'Customer collaborator password, used in login',
  })
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  readonly password: string;
}
