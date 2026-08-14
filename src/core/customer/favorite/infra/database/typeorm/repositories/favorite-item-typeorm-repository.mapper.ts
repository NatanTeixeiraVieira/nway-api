import { FavoriteItem } from '@/core/customer/favorite/domain/entities/favorite-item.aggregate';
import { CustomerFavoriteItemSchema } from '@/core/customer/favorite/infra/database/typeorm/schemas/customer-favorite-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class FavoriteItemTypeOrmRepositoryMapper {
  static toEntity(schema: CustomerFavoriteItemSchema): FavoriteItem {
    return new FavoriteItem({
      id: schema.id,
      customerId: Id.ensure(schema.customerId),
      productId: Id.ensure(schema.productId),
      audit: {
        createdAt: schema.createdAt ?? undefined,
      },
    });
  }

  static toSchema(aggregate: FavoriteItem): CustomerFavoriteItemSchema {
    return new CustomerFavoriteItemSchema({
      id: aggregate.id.value,
      customerId: aggregate.customerId.value,
      productId: aggregate.productId.value,
      createdAt: aggregate.audit?.createdAt ?? null,
    });
  }
}
