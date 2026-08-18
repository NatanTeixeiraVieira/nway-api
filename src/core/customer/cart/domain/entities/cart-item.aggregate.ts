import { CartItemAnswer } from '@/core/customer/cart/domain/entities/cart-item-answer.entity';
import { CartItemValidatorFactory } from '@/core/customer/cart/domain/validators/cart-item.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartItemAudit = {
  createdAt?: Date;
};

export type CartItemProps = {
  customerId: Id;
  productId: Id;
  quantity: number;
  answers: CartItemAnswer[];
};

type CartItemCreateCommand = {
  customerId: Id;
  productId: Id;
  quantity?: number;
};

export type CartItemAnswerCommand = {
  id?: string;
  customFieldId: Id;
  answerText: string | null;
  answerOptionId: Id | null;
};

export interface CartItem extends CartItemProps {}

export class CartItem extends AggregateRoot<CartItemProps, CartItemAudit> {
  static create(props: CartItemCreateCommand): CartItem {
    return new CartItem({
      customerId: props.customerId,
      productId: props.productId,
      quantity: props.quantity ?? 1,
      answers: [],
      audit: {
        createdAt: new Date(),
      },
    });
  }

  setAnswers(answers: CartItemAnswerCommand[]): void {
    this.props.answers = answers.map(
      (answer) =>
        new CartItemAnswer({
          id: answer.id,
          customFieldId: answer.customFieldId,
          answerText: answer.answerText,
          answerOptionId: answer.answerOptionId,
        }),
    );
    this.validate();
  }

  increaseQuantity(): void {
    this.props.quantity += 1;
    this.validate();
  }

  decreaseQuantity(): void {
    this.props.quantity = Math.max(1, this.props.quantity - 1);
    this.validate();
  }

  addQuantity(amount: number): void {
    this.props.quantity += amount;
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = CartItemValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('customerId');
    this.copyErrors('productId');
  }

  private copyErrors(key: NotifiableKeys<CartItemProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
