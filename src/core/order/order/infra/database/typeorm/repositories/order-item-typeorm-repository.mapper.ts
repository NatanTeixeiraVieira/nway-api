import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class OrderItemTypeOrmRepositoryMapper {
  static toEntity(schema: OrderItemSchema): OrderItem {
    return new OrderItem({
      id: schema.id,
      orderId: Id.ensure(schema.orderId),
      productId: Id.ensure(schema.productId),
      productName: schema.productName,
      quantity: schema.quantity,
      unitPrice: schema.unitPrice,
      totalValue: schema.totalValue,
      audit: {
        createdAt: schema.createdAt!,
      },
    });
  }

  static toSchema(aggregate: OrderItem): OrderItemSchema {
    return new OrderItemSchema({
      id: aggregate.id.value,
      orderId: aggregate.orderId.value,
      productId: aggregate.productId.value,
      productName: aggregate.productName,
      quantity: aggregate.quantity,
      unitPrice: aggregate.unitPrice,
      totalValue: aggregate.totalValue,
      createdAt: aggregate.audit!.createdAt,
    });
  }
}
