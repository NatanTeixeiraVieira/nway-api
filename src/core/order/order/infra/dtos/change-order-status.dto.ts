import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ChangeOrderStatusDto {
  @ApiProperty({ description: 'ID of the status to set on the order' })
  @IsUUID()
  readonly statusId: string;
}
