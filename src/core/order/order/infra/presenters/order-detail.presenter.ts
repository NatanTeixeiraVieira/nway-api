import { OrderDetail } from '@/core/order/order/application/queries/order.query';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class OrderCustomerPresenter {
  @ApiProperty({ description: 'Customer name' })
  name: string;

  @ApiProperty({ description: 'Customer email' })
  email: string;

  @ApiPropertyOptional({ description: 'Customer phone', nullable: true })
  phone: string | null;
}

class OrderDeliveryAddressPresenter {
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

  @ApiPropertyOptional({ description: 'City name', nullable: true })
  cityName: string | null;

  @ApiPropertyOptional({ description: 'State UF', nullable: true })
  stateUf: string | null;
}

class OrderDetailItemCustomFieldAnswerPresenter {
  @ApiProperty({ description: 'Custom field label' })
  label: string;

  @ApiProperty({ description: 'Answer value' })
  value: string;
}

class OrderDetailItemPresenter {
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
    type: OrderDetailItemCustomFieldAnswerPresenter,
    isArray: true,
  })
  customFieldAnswers: OrderDetailItemCustomFieldAnswerPresenter[];
}

class OrderStatusPresenter {
  @ApiProperty({ description: 'Status ID' })
  id: string;

  @ApiProperty({ description: 'Status name' })
  name: string;

  @ApiProperty({ description: 'Status color in hexadecimal' })
  color: string;

  @ApiProperty({
    description: "Whether this is the establishment's final (delivered) status",
  })
  isFinal: boolean;
}

export class OrderDetailPresenter {
  @ApiProperty({ description: 'Order ID' })
  id: string;

  @ApiProperty({ description: 'Order number' })
  orderNumber: number;

  @ApiProperty({ type: OrderCustomerPresenter })
  customer: OrderCustomerPresenter;

  @ApiPropertyOptional({ type: OrderDeliveryAddressPresenter, nullable: true })
  deliveryAddress: OrderDeliveryAddressPresenter | null;

  @ApiProperty({ type: OrderDetailItemPresenter, isArray: true })
  items: OrderDetailItemPresenter[];

  @ApiProperty({ type: OrderStatusPresenter })
  status: OrderStatusPresenter;

  @ApiProperty({ description: 'Payment method name' })
  paymentMethodName: string;

  @ApiProperty({ description: 'Items total value' })
  value: number;

  @ApiProperty({ description: 'Delivery value' })
  deliveryValue: number;

  @ApiProperty({ description: 'Final value (items + delivery)' })
  finalValue: number;

  @ApiPropertyOptional({ description: 'Observation', nullable: true })
  observation: string | null;

  @ApiPropertyOptional({ description: 'Cancelation reason', nullable: true })
  cancelationReason: string | null;

  @ApiPropertyOptional({ description: 'Canceled at', nullable: true })
  canceledAt: Date | null;

  @ApiProperty({ description: 'Order creation date' })
  createdAt: Date;

  constructor(output: OrderDetail) {
    this.id = output.id;
    this.orderNumber = output.orderNumber;
    this.customer = output.customer;
    this.deliveryAddress = output.deliveryAddress;
    this.items = output.items;
    this.status = output.status;
    this.paymentMethodName = output.paymentMethodName;
    this.value = output.value;
    this.deliveryValue = output.deliveryValue;
    this.finalValue = output.finalValue;
    this.observation = output.observation;
    this.cancelationReason = output.cancelationReason;
    this.canceledAt = output.canceledAt;
    this.createdAt = output.createdAt;
  }
}
