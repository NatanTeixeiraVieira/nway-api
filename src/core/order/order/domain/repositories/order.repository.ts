import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';

export interface OrderRepository extends CreateRepository<Order> {}
