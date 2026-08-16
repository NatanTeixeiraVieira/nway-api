import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class DeactivateEstablishmentDto {
  @ApiProperty({ description: 'Reason for the permanent deactivation' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  reason: string;
}
