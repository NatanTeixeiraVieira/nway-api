import { OrderValidatorFactory } from '@/core/order/order/domain/validators/order.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type OrderAudit = {
  createdAt: Date;
};

export type CancelationSource = 'customer' | 'system';

export type OrderProps = {
  establishmentId: Id;
  customerId: Id;
  statusId: Id;
  cancelationReason: string | null;
  cancelationSource: CancelationSource | null;
  canceledAt: Date | null;
  finishedAt: Date | null;
  value: number;
  deliveryValue: number;
  finalValue: number;
  establishmentPaymentMethodId: Id;
  observation: string | null;
  orderNumber: number | null;
  deliveryPostalCode: string;
  deliveryStreet: string;
  deliveryStreetNumber: string | null;
  deliveryComplement: string | null;
  deliveryNeighborhood: string | null;
  deliveryCityId: Id | null;
};

type OrderCreateCommand = {
  establishmentId: Id;
  customerId: Id;
  statusId: Id;
  value: number;
  deliveryValue: number;
  establishmentPaymentMethodId: Id;
  observation?: string | null;
  deliveryPostalCode: string;
  deliveryStreet: string;
  deliveryStreetNumber: string | null;
  deliveryComplement: string | null;
  deliveryNeighborhood: string | null;
  deliveryCityId: Id | null;
};

export interface Order extends OrderProps {}

export class Order extends AggregateRoot<OrderProps, OrderAudit> {
  static create(props: OrderCreateCommand): Order {
    const finalValue =
      Math.round((props.value + props.deliveryValue) * 100) / 100;

    return new Order({
      establishmentId: props.establishmentId,
      customerId: props.customerId,
      statusId: props.statusId,
      cancelationReason: null,
      cancelationSource: null,
      canceledAt: null,
      finishedAt: null,
      value: props.value,
      deliveryValue: props.deliveryValue,
      finalValue,
      establishmentPaymentMethodId: props.establishmentPaymentMethodId,
      observation: props.observation ?? null,
      orderNumber: null,
      deliveryPostalCode: props.deliveryPostalCode,
      deliveryStreet: props.deliveryStreet,
      deliveryStreetNumber: props.deliveryStreetNumber,
      deliveryComplement: props.deliveryComplement,
      deliveryNeighborhood: props.deliveryNeighborhood,
      deliveryCityId: props.deliveryCityId,
      audit: {
        createdAt: new Date(),
      },
    });
  }

  assignOrderNumber(orderNumber: number): void {
    this.props.orderNumber = orderNumber;
  }

  changeStatus(statusId: Id): void {
    this.props.statusId = statusId;
    this.validate();
  }

  finish(statusId: Id): void {
    this.props.statusId = statusId;
    this.props.finishedAt = new Date();
    this.validate();
  }

  cancel(reason: string, source: CancelationSource = 'customer'): void {
    this.props.cancelationReason = reason;
    this.props.cancelationSource = source;
    this.props.canceledAt = new Date();
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = OrderValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
    this.copyErrors('customerId');
    this.copyErrors('statusId');
    this.copyErrors('establishmentPaymentMethodId');
  }

  private copyErrors(key: NotifiableKeys<OrderProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
