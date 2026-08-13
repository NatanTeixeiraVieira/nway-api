import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CancelOrderDto {
  @ApiProperty({ description: 'Reason for cancelling the order' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  readonly reason: string;
}
