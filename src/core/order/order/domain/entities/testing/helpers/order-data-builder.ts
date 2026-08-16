import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

export function OrderDataBuilder(
  props?: Partial<Omit<Order, 'id'> & { id: string }>,
): Order {
  return new Order({
    establishmentId: Id.ensure(),
    customerId: Id.ensure(),
    statusId: Id.ensure(),
    cancelationReason: null,
    cancelationSource: null,
    canceledAt: null,
    finishedAt: null,
    value: 100,
    deliveryValue: 10,
    finalValue: 110,
    establishmentPaymentMethodId: Id.ensure(),
    observation: null,
    orderNumber: null,
    deliveryPostalCode: '01310100',
    deliveryStreet: 'Avenida Paulista',
    deliveryStreetNumber: '1000',
    deliveryComplement: null,
    deliveryNeighborhood: 'Bela Vista',
    deliveryCityId: Id.ensure(),
    audit: {
      createdAt: new Date(),
    },
    ...props,
  });
}
