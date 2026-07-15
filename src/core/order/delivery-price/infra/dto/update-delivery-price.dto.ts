import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsPositive, Max, Min } from 'class-validator';

export class UpdateDeliveryPriceDto {
  @ApiProperty({ description: 'Delivery price radius in KM' })
  @IsPositive()
  @IsNotEmpty()
  @Min(0.1)
  @Max(1000)
  radiusKm: number;

  @ApiProperty({ description: 'Delivery price' })
  @IsPositive()
  @IsNotEmpty()
  @Min(0.1)
  @Max(1000)
  price: number;
}
