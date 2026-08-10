import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class CartItemTypeOrmRepositoryMapper {
  static toEntity(schema: CustomerCartItemSchema): CartItem {
    return new CartItem({
      id: schema.id,
      customerId: Id.ensure(schema.customerId),
      productId: Id.ensure(schema.productId),
      quantity: schema.quantity,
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
    });
  }
}
