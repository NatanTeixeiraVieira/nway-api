import { FindCustomerOrdersPaginated } from '@/core/order/order/application/queries/order.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CustomerOrderStatusPresenter {
  @ApiProperty({ description: 'Status name' })
  name: string;

  @ApiProperty({ description: 'Status color in hexadecimal' })
  color: string;

  @ApiProperty({ description: 'Whether this status allows order cancellation' })
  allowCancellation: boolean;
}

class CustomerOrderItemCustomFieldAnswerPresenter {
  @ApiProperty({ description: 'Custom field label' })
  label: string;

  @ApiProperty({ description: 'Answer value' })
  value: string;
}

class CustomerOrderItemPresenter {
  @ApiProperty({ description: 'Order item ID' })
  id: string;

  @ApiProperty({ description: 'Product name' })
  productName: string;

  @ApiProperty({ description: 'Quantity' })
  quantity: number;

  @ApiProperty({ description: 'Unit price' })
  unitPrice: number;

  @ApiProperty({ description: 'Total value for this item' })
  totalValue: number;

  @ApiProperty({
    description: 'Custom field answers given for this item',
    type: CustomerOrderItemCustomFieldAnswerPresenter,
    isArray: true,
  })
  customFieldAnswers: CustomerOrderItemCustomFieldAnswerPresenter[];
}

class CustomerOrderDeliveryAddressPresenter {
  @ApiProperty({ description: 'Postal code' })
  postalCode: string;

  @ApiProperty({ description: 'Street' })
  street: string;

  @ApiPropertyOptional({ description: 'Street number', nullable: true })
  streetNumber: string | null;

  @ApiPropertyOptional({ description: 'Complement', nullable: true })
  complement: string | null;

  @ApiPropertyOptional({ description: 'Neighborhood', nullable: true })
  neighborhood: string | null;
}

class CustomerOrderListItemPresenter {
  @ApiProperty({ description: 'Order ID' })
  id: string;

  @ApiProperty({ description: 'Order number' })
  orderNumber: number;

  @ApiProperty({ description: 'Establishment ID' })
  establishmentId: string;

  @ApiProperty({ description: 'Establishment name' })
  establishmentName: string;

  @ApiProperty({ description: 'Order creation date' })
  createdAt: Date;

  @ApiProperty({ type: CustomerOrderStatusPresenter })
  status: CustomerOrderStatusPresenter;

  @ApiProperty({ description: 'Cancellation timestamp', nullable: true })
  canceledAt: Date | null;

  @ApiProperty({ type: CustomerOrderItemPresenter, isArray: true })
  items: CustomerOrderItemPresenter[];

  @ApiProperty({ type: CustomerOrderDeliveryAddressPresenter })
  deliveryAddress: CustomerOrderDeliveryAddressPresenter;

  @ApiProperty({ description: 'Payment method name' })
  paymentMethodName: string;

  @ApiProperty({ description: 'Items total value' })
  value: number;

  @ApiProperty({ description: 'Delivery value' })
  deliveryValue: number;

  @ApiProperty({ description: 'Final value (items + delivery)' })
  finalValue: number;

  constructor(output: FindCustomerOrdersPaginated['items'][number]) {
    this.id = output.id;
    this.orderNumber = output.orderNumber;
    this.establishmentId = output.establishmentId;
    this.establishmentName = output.establishmentName;
    this.createdAt = output.createdAt;
    this.status = output.status;
    this.canceledAt = output.canceledAt;
    this.items = output.items;
    this.deliveryAddress = output.deliveryAddress;
    this.paymentMethodName = output.paymentMethodName;
    this.value = output.value;
    this.deliveryValue = output.deliveryValue;
    this.finalValue = output.finalValue;
  }
}

export class FindMyOrdersPaginatedPresenter extends PaginationPresenter<CustomerOrderListItemPresenter> {
  constructor(output: FindCustomerOrdersPaginated) {
    super(output, CustomerOrderListItemPresenter);
  }
}
