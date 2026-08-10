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
};

type CartItemCreateCommand = {
  customerId: Id;
  productId: Id;
  quantity?: number;
};

export interface CartItem extends CartItemProps {}

export class CartItem extends AggregateRoot<CartItemProps, CartItemAudit> {
  static create(props: CartItemCreateCommand): CartItem {
    return new CartItem({
      customerId: props.customerId,
      productId: props.productId,
      quantity: props.quantity ?? 1,
      audit: {
        createdAt: new Date(),
      },
    });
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
