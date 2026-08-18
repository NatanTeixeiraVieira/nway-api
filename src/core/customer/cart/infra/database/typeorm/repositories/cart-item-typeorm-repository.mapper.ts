import { CartItemAnswer } from '@/core/customer/cart/domain/entities/cart-item-answer.entity';
import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CustomerCartItemCustomFieldAnswerSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item-custom-field-answer.schema';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class CartItemTypeOrmRepositoryMapper {
  static toEntity(schema: CustomerCartItemSchema): CartItem {
    return new CartItem({
      id: schema.id,
      customerId: Id.ensure(schema.customerId),
      productId: Id.ensure(schema.productId),
      quantity: schema.quantity,
      answers: (schema.answers ?? []).map(
        (answer) =>
          new CartItemAnswer({
            id: answer.id,
            customFieldId: Id.ensure(answer.customField.id),
            answerText: answer.answerText,
            answerOptionId: answer.answerOption
              ? Id.ensure(answer.answerOption.id)
              : null,
          }),
      ),
      audit: {
        createdAt: schema.createdAt ?? undefined,
      },
    });
  }

  static toEntityList(schemas: CustomerCartItemSchema[]): CartItem[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: CartItem): CustomerCartItemSchema {
    return new CustomerCartItemSchema({
      id: aggregate.id.value,
      customerId: aggregate.customerId.value,
      productId: aggregate.productId.value,
      quantity: aggregate.quantity,
      createdAt: aggregate.audit?.createdAt ?? null,
      answers: aggregate.answers.map(
        (answer) =>
          new CustomerCartItemCustomFieldAnswerSchema({
            id: answer.id.value,
            answerText: answer.answerText,
            cartItem: CustomerCartItemSchema.from({ id: aggregate.id.value }),
            customField: ProductCustomFieldsSchema.from({
              id: answer.customFieldId.value,
            }),
            answerOption: answer.answerOptionId
              ? ProductCustomFieldOptionsSchema.from({
                  id: answer.answerOptionId.value,
                })
              : null,
          }),
      ),
    });
  }
}
