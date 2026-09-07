import {
  CancelationSource,
  Order,
} from '@/core/order/order/domain/entities/order.aggregate';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class OrderTypeOrmRepositoryMapper {
  static toEntity(schema: OrderSchema): Order {
    return new Order({
      id: schema.id,
      establishmentId: Id.ensure(schema.establishmentId),
      customerId: Id.ensure(schema.customerId),
      statusId: Id.ensure(schema.statusId),
      cancelationReason: schema.cancelationReason,
      cancelationSource: schema.cancelationSource as CancelationSource | null,
      canceledAt: schema.canceledAt,
      finishedAt: schema.finishedAt,
      value: schema.value,
      deliveryValue: schema.deliveryValue,
      finalValue: schema.finalValue,
      establishmentPaymentMethodId: Id.ensure(
        schema.establishmentPaymentMethodId,
      ),
      observation: schema.observation,
      orderNumber: schema.orderNumber ?? null,
      deliveryPostalCode: schema.deliveryPostalCode,
      deliveryStreet: schema.deliveryStreet,
      deliveryStreetNumber: schema.deliveryStreetNumber,
      deliveryComplement: schema.deliveryComplement,
      deliveryNeighborhood: schema.deliveryNeighborhood,
      deliveryCityId: schema.deliveryCityId
        ? Id.ensure(schema.deliveryCityId)
        : null,
      audit: {
        createdAt: schema.createdAt!,
      },
    });
  }

  static toSchema(aggregate: Order): OrderSchema {
    return new OrderSchema({
      id: aggregate.id.value,
      establishmentId: aggregate.establishmentId.value,
      customerId: aggregate.customerId.value,
      statusId: aggregate.statusId.value,
      cancelationReason: aggregate.cancelationReason,
      cancelationSource: aggregate.cancelationSource,
      canceledAt: aggregate.canceledAt,
      finishedAt: aggregate.finishedAt,
      value: aggregate.value,
      deliveryValue: aggregate.deliveryValue,
      finalValue: aggregate.finalValue,
      establishmentPaymentMethodId:
        aggregate.establishmentPaymentMethodId.value,
      observation: aggregate.observation,
      // Assigned by CreateOrderUseCase before the insert; the database no
      // longer generates it.
      orderNumber: aggregate.orderNumber!,
      deliveryPostalCode: aggregate.deliveryPostalCode,
      deliveryStreet: aggregate.deliveryStreet,
      deliveryStreetNumber: aggregate.deliveryStreetNumber,
      deliveryComplement: aggregate.deliveryComplement,
      deliveryNeighborhood: aggregate.deliveryNeighborhood,
      deliveryCityId: aggregate.deliveryCityId?.value ?? null,
      createdAt: aggregate.audit!.createdAt,
    });
  }
}
