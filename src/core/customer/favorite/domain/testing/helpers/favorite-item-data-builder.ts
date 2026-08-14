import { FavoriteItem } from '@/core/customer/favorite/domain/entities/favorite-item.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

export function FavoriteItemDataBuilder(
  props?: Partial<Omit<FavoriteItem, 'id'> & { id: string }>,
): FavoriteItem {
  return new FavoriteItem({
    customerId: Id.ensure(),
    productId: Id.ensure(),
    audit: {
      createdAt: new Date(),
    },
    ...props,
  });
}
