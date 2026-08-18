import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

export function CartItemDataBuilder(
  props?: Partial<Omit<CartItem, 'id'> & { id: string }>,
): CartItem {
  return new CartItem({
    customerId: Id.ensure(),
    productId: Id.ensure(),
    quantity: 1,
    answers: [],
    audit: {
      createdAt: new Date(),
    },
    ...props,
  });
}
