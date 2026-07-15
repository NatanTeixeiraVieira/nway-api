import { DeliveryPriceOutput } from '@/core/order/delivery-price/application/outputs/delivery-price.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDeliveryPricePresenter {
  @ApiProperty({ description: 'Created delivery price ID' })
  readonly id: string;

  constructor(output: DeliveryPriceOutput) {
    this.id = output.id.value;
  }
}
