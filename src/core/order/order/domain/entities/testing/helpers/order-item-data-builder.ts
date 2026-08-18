import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

export function OrderItemDataBuilder(
  props?: Partial<Omit<OrderItem, 'id'> & { id: string }>,
): OrderItem {
  return new OrderItem({
    orderId: Id.ensure(),
    productId: Id.ensure(),
    productName: 'Produto Teste',
    quantity: 1,
    unitPrice: 10,
    totalValue: 10,
    answers: [],
    audit: {
      createdAt: new Date(),
    },
    ...props,
  });
}
