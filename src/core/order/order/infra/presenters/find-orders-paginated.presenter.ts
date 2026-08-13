import { FindOrdersPaginated } from '@/core/order/order/application/queries/order.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class OrderListItemPresenter {
  @ApiProperty({ description: 'Order ID' })
  id: string;

  @ApiProperty({ description: 'Order number' })
  orderNumber: number;

  @ApiProperty({ description: 'Customer name' })
  customerName: string;

  @ApiProperty({ description: 'Customer phone', nullable: true })
  customerPhone: string | null;

  @ApiProperty({ description: 'Number of items in the order' })
  itemsCount: number;

  @ApiProperty({ description: 'Items total value' })
  value: number;

  @ApiProperty({ description: 'Delivery value' })
  deliveryValue: number;

  @ApiProperty({ description: 'Final value (items + delivery)' })
  finalValue: number;

  @ApiProperty({ description: 'Status ID' })
  statusId: string;

  @ApiProperty({ description: 'Status name' })
  statusName: string;

  @ApiProperty({ description: 'Status color in hexadecimal' })
  statusColor: string;

  @ApiProperty({ description: 'Payment method name' })
  paymentMethodName: string;

  @ApiProperty({ description: 'Cancellation timestamp', nullable: true })
  canceledAt: Date | null;

  @ApiProperty({ description: 'Order creation date' })
  createdAt: Date;

  constructor(output: FindOrdersPaginated['items'][number]) {
    this.id = output.id;
    this.orderNumber = output.orderNumber;
    this.customerName = output.customerName;
    this.customerPhone = output.customerPhone;
    this.itemsCount = output.itemsCount;
    this.value = output.value;
    this.deliveryValue = output.deliveryValue;
    this.finalValue = output.finalValue;
    this.statusId = output.statusId;
    this.statusName = output.statusName;
    this.statusColor = output.statusColor;
    this.paymentMethodName = output.paymentMethodName;
    this.canceledAt = output.canceledAt;
    this.createdAt = output.createdAt;
  }
}

export class FindOrdersPaginatedPresenter extends PaginationPresenter<OrderListItemPresenter> {
  constructor(output: FindOrdersPaginated) {
    super(output, OrderListItemPresenter);
  }
}
