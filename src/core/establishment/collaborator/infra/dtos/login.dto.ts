import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CollaboratorLoginDto {
  @ApiProperty({
    description: 'Establishment collaborator email, used in login',
  })
  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @ApiProperty({
    description: 'Establishment collaborator password, used in login',
  })
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  readonly password: string;
}
