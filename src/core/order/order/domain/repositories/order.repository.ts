import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { FindByIdEstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';

export interface OrderRepository
  extends
    CreateRepository<Order>,
    FindByIdEstablishmentScopedRepository<Order>,
    UpdateRepository<Order> {}
