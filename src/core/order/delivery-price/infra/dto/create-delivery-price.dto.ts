import {
  MAX_DELIVERY_PRICE,
  MAX_DELIVERY_RADIUS_KM,
} from '@/core/order/delivery-price/domain/constants/limits';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, Max, Min } from 'class-validator';

export class CreateDeliveryPriceDto {
  @ApiProperty({
    description: 'Delivery price radius in KM, with at most one decimal place',
    minimum: 0.1,
    maximum: MAX_DELIVERY_RADIUS_KM,
  })
  @IsNumber({ maxDecimalPlaces: 1 })
  @IsPositive()
  @IsNotEmpty()
  @Min(0.1)
  @Max(MAX_DELIVERY_RADIUS_KM)
  radiusKm: number;

  @ApiProperty({
    description: 'Delivery price',
    minimum: 0.1,
    maximum: MAX_DELIVERY_PRICE,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @IsNotEmpty()
  @Min(0.1)
  @Max(MAX_DELIVERY_PRICE)
  price: number;
}
