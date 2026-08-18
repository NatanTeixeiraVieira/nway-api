import { OrderItemAnswer } from '@/core/order/order/domain/entities/order-item-answer.entity';
import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { OrderItemCustomFieldAnswerSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item-custom-field-answer.schema';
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
      answers: (schema.customFieldAnswers ?? []).map(
        (answer) =>
          new OrderItemAnswer({
            id: answer.id,
            fieldLabel: answer.fieldLabel,
            answerValue: answer.answerValue,
          }),
      ),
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
      customFieldAnswers: aggregate.answers.map(
        (answer) =>
          new OrderItemCustomFieldAnswerSchema({
            id: answer.id.value,
            fieldLabel: answer.fieldLabel,
            answerValue: answer.answerValue,
            createdAt: aggregate.audit!.createdAt,
            orderItem: OrderItemSchema.from({ id: aggregate.id.value }),
          }),
      ),
    });
  }
}
