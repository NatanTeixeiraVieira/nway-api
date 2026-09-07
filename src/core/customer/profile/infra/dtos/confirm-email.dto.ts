import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CustomerConfirmEmailDto {
  @ApiProperty({
    description: 'Email verification token received by email',
  })
  @IsString()
  @IsNotEmpty()
  readonly token: string;
}
