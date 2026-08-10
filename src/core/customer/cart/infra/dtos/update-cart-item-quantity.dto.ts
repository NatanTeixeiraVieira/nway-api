import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class UpdateCartItemQuantityDto {
  @ApiProperty({
    description: 'Whether to increment or decrement the item quantity by 1',
    enum: ['increment', 'decrement'],
  })
  @IsNotEmpty()
  @IsEnum(['increment', 'decrement'])
  action: 'increment' | 'decrement';
}
