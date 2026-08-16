import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ConfirmEstablishmentReactivationDto {
  @ApiProperty({ description: 'Single-use reactivation token sent by email' })
  @IsString()
  @IsNotEmpty()
  token: string;
}
