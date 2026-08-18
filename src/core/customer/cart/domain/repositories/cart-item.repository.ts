import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import {
  CreateRepository,
  DeleteRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CartItemRepository
  extends
    CreateRepository<CartItem>,
    UpdateRepository<CartItem>,
    DeleteRepository<CartItem>,
    FindByIdRepository<CartItem> {
  findEmptyAnswersByCustomerIdAndProductId(
    customerId: Id,
    productId: Id,
  ): Promise<CartItem | null>;
  findByCustomerId(customerId: Id): Promise<CartItem[]>;
  deleteAllByCustomerId(customerId: Id): Promise<void>;
}
