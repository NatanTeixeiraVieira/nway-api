import { FindDeliveryPricePaginated } from '@/core/order/delivery-price/application/queries/status.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class DeliveryPricePresenter {
  @ApiProperty({ description: 'Status ID' })
  id: string;

  @ApiProperty({ description: 'Delivery price radius in KM' })
  radiusKm: number;

  @ApiProperty({ description: 'Delivery price' })
  price: number;

  constructor(output: FindDeliveryPricePaginated['items'][number]) {
    this.id = output.id;
    this.radiusKm = output.radiusKm;
    this.price = output.price;
  }
}

export class FindDeliveryPricePaginatedPresenter extends PaginationPresenter<DeliveryPricePresenter> {
  constructor(output: FindDeliveryPricePaginated) {
    super(output, DeliveryPricePresenter);
  }
}
