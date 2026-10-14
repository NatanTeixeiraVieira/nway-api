import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { Id } from '@/shared/domain/vos/id.vo';

// Called after a conditional transition affected no rows: re-reads the order
// to tell the caller what beat it, so the UI can show a specific message
// instead of a generic conflict.
export async function orderTransitionConflict(
  orderRepository: OrderRepository,
  orderId: Id,
  establishmentId: Id,
): Promise<ConflictError> {
  const current = await orderRepository.findById(orderId, establishmentId);

  if (current?.canceledAt) {
    return new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_CANCELED);
  }

  if (current?.finishedAt) {
    return new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED);
  }

  return new ConflictError(OrderErrorCodeApp.ORDER_STATUS_CHANGED_CONCURRENTLY);
}
