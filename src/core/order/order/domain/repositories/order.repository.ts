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

  /*
   * Conditional writes for each state transition. Each one only applies if
   * the order is still open (not canceled, not finished) and - where an
   * expected status is given - still in the status the caller's business
   * rule was checked against. They return false when a concurrent request
   * got there first; the caller must treat that as a conflict, never retry
   * blindly, since the rule it validated may no longer hold.
   */
  tryCancel(order: Order, expectedStatusId: Id): Promise<boolean>;
  /** Platform-initiated cancellation: wins over any status change. */
  tryCancelBySystem(order: Order): Promise<boolean>;
  tryChangeStatus(order: Order, expectedStatusId: Id): Promise<boolean>;
  tryFinish(order: Order, expectedStatusId: Id): Promise<boolean>;
}
