import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';

export interface OrderItemRepository extends CreateRepository<OrderItem> {}
