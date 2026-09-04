import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CollaboratorResetPasswordDto {
  @ApiProperty({
    description: 'Password reset token received by email',
  })
  @IsString()
  @IsNotEmpty()
  readonly token: string;

  @ApiProperty({
    description: 'New password',
  })
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  readonly password: string;
}
