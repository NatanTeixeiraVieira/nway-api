import { FavoriteItem } from '@/core/customer/favorite/domain/entities/favorite-item.aggregate';
import {
  CreateRepository,
  DeleteRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface FavoriteItemRepository
  extends CreateRepository<FavoriteItem>, DeleteRepository<FavoriteItem> {
  findByCustomerIdAndProductId(
    customerId: Id,
    productId: Id,
  ): Promise<FavoriteItem | null>;
}
