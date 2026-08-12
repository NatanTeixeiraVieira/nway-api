import { CreateOrderOutput } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderPresenter {
  @ApiProperty({ description: 'Order ID' })
  readonly id: string;

  @ApiProperty({ description: 'Order number' })
  readonly orderNumber: number;

  @ApiPropertyOptional({
    description:
      'ID of the address created during checkout, when the customer had no saved address',
    nullable: true,
  })
  readonly newAddressId: string | null;

  constructor(output: CreateOrderOutput) {
    this.id = output.id;
    this.orderNumber = output.orderNumber;
    this.newAddressId = output.newAddressId;
  }
}
