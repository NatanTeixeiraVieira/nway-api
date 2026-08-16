import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SuperAdminLoginDto {
  @ApiProperty({
    description: 'Super admin email, used in login',
  })
  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @ApiProperty({
    description: 'Super admin password, used in login',
  })
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  readonly password: string;
}
