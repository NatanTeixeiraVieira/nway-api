import { OrderItemAnswer } from '@/core/order/order/domain/entities/order-item-answer.entity';
import { OrderItemValidatorFactory } from '@/core/order/order/domain/validators/order-item.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type OrderItemAudit = {
  createdAt: Date;
};

export type OrderItemProps = {
  orderId: Id;
  productId: Id;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  answers: OrderItemAnswer[];
};

type OrderItemCreateCommand = {
  orderId: Id;
  productId: Id;
  productName: string;
  quantity: number;
  unitPrice: number;
  customFieldAnswers?: {
    fieldLabel: string;
    answerValue: string;
  }[];
};

export interface OrderItem extends OrderItemProps {}

export class OrderItem extends AggregateRoot<OrderItemProps, OrderItemAudit> {
  static create(props: OrderItemCreateCommand): OrderItem {
    const totalValue = Math.round(props.unitPrice * props.quantity * 100) / 100;

    return new OrderItem({
      orderId: props.orderId,
      productId: props.productId,
      productName: props.productName,
      quantity: props.quantity,
      unitPrice: props.unitPrice,
      totalValue,
      answers: (props.customFieldAnswers ?? []).map(
        (answer) =>
          new OrderItemAnswer({
            fieldLabel: answer.fieldLabel,
            answerValue: answer.answerValue,
          }),
      ),
      audit: {
        createdAt: new Date(),
      },
    });
  }

  protected validate(fields?: string[]): void {
    const validator = OrderItemValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('orderId');
    this.copyErrors('productId');
  }

  private copyErrors(key: NotifiableKeys<OrderItemProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
