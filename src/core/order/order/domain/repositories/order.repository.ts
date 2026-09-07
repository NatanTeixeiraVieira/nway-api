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
  /**
   * All non-canceled orders of an establishment, excluding the given final
   * status (if any). Used to bulk-cancel active orders when an
   * establishment is suspended.
   */
  findActiveByEstablishmentId(
    establishmentId: Id,
    excludeStatusId: Id | null,
  ): Promise<Order[]>;

  /**
   * Reserves the next order number for the establishment. Order numbers are
   * sequential per establishment, not platform-wide, so this has to come from
   * a counter row rather than a Postgres sequence. Must be called inside the
   * same transaction that inserts the order.
   */
  nextOrderNumber(establishmentId: Id): Promise<number>;
}
