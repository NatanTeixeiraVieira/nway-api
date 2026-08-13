import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { FindByIdEstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface OrderRepository
  extends
    CreateRepository<Order>,
    FindByIdEstablishmentScopedRepository<Order>,
    UpdateRepository<Order> {
  findByIdAndCustomerId(id: Id, customerId: Id): Promise<Order | null>;
}
