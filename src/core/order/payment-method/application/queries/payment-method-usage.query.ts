import { Id } from '@/shared/domain/vos/id.vo';

export interface PaymentMethodUsageQuery {
  /**
   * Whether an order that is still in flight — not canceled and not in its
   * final status — was placed with this payment method.
   */
  isUsedByPendingOrder(establishmentPaymentMethodId: Id): Promise<boolean>;
}
