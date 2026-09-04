import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CollaboratorForgotPasswordDto {
  @ApiProperty({
    description: 'Establishment collaborator email',
    example: 'test@email.com',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  readonly email: string;
}
