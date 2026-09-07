import { Id } from '@/shared/domain/vos/id.vo';

export interface PendingOrdersQuery {
  /**
   * Whether the establishment still has an order in flight — not canceled and
   * not in its final status, the same definition the platform-initiated
   * suspension cascade uses when it picks orders to cancel.
   */
  hasPendingOrders(establishmentId: Id): Promise<boolean>;
}
