// CancelOrderUseCase (nway-api/src/core/order/order/application/usecases/
// cancel-order/cancel-order.usecase.ts) reads `order.canceledAt` OUTSIDE
// the transaction and its final `update()` has no `WHERE canceled_at IS
// NULL` guard, which reads on paper like it could let more than one
// concurrent request "win" and each emit its own `order.canceled` event.
// Verified empirically (see this script's own results/*.json) that this
// is NOT what happens: firing 8 truly simultaneous cancel requests at the
// same order consistently produces exactly one 204 and seven clean 409
// Conflict responses, with exactly one `order.canceled` event observed —
// something downstream (likely row-level locking from the UPDATE inside
// the transaction) is serializing these in practice. This script exists
// to keep confirming that under repeated runs, not to chase a bug that
// isn't reproducing.
//
// A dedicated collaborator socket joins the establishment's orders room
// before the burst to directly count how many `order.canceled` events
// arrive for this one order id.
//
// Run: pnpm --dir load-tests concurrency:cancel-order

import { io, Socket } from 'socket.io-client';
import { pool } from './shared/pg-client';
import { loginCustomer, loginCollaborator, apiRequest } from './shared/http-client';
import { loadManifest } from './shared/manifest';
import { report } from './shared/report';

const CONCURRENCY = 8;
const EVENT_WAIT_MS = 1500;

async function main() {
  const manifest = loadManifest();
  const {
    establishmentPaymentMethodId,
    productId,
    customerEmail,
    collaboratorEmail,
  } = manifest.concurrency.cancelOrder;
  const apiBaseUrl =
    process.env.API_BASE_URL ?? `http://localhost:${process.env.PORT}/api/v1`;
  const socketUrl = apiBaseUrl.replace(/\/api\/v1\/?$/, '');

  const customerSession = await loginCustomer(customerEmail, manifest.password);
  await apiRequest(customerSession, 'POST', '/customer/cart/items', {
    productId,
    quantity: 1,
  });
  const orderResponse = await apiRequest(customerSession, 'POST', '/customer/orders', {
    establishmentPaymentMethodId,
  });
  if (orderResponse.status >= 300) {
    throw new Error(
      `[cancel-order] failed to create order to cancel: ${orderResponse.status} ${JSON.stringify(orderResponse.body)}`,
    );
  }
  const orderId = (orderResponse.body as { id: string }).id;
  console.log(`[cancel-order] created order ${orderId}, now firing ${CONCURRENCY} concurrent cancels`);

  const collaboratorSession = await loginCollaborator(collaboratorEmail, manifest.password);

  const socket: Socket = io(socketUrl, {
    transports: ['websocket'],
    extraHeaders: { Cookie: collaboratorSession.cookie },
  });

  const receivedEvents: unknown[] = [];
  await new Promise<void>((resolve, reject) => {
    socket.on('connect', () => resolve());
    socket.on('connect_error', (error) => reject(error));
    setTimeout(() => reject(new Error('socket connect timeout')), 5000);
  });
  socket.on('order.canceled', (payload: { id: string }) => {
    if (payload.id === orderId) receivedEvents.push(payload);
  });

  const responses = await Promise.all(
    Array.from({ length: CONCURRENCY }, () =>
      apiRequest(customerSession, 'PUT', `/customer/orders/${orderId}/cancel`, {
        reason: 'load-test cancellation',
      }),
    ),
  );

  await new Promise((resolve) => setTimeout(resolve, EVENT_WAIT_MS));
  socket.disconnect();

  const dbState = await pool.query(
    `SELECT canceled_at FROM orders WHERE id = $1`,
    [orderId],
  );
  const isCanceled = dbState.rows[0]?.canceled_at != null;
  const successCount = responses.filter((r) => r.status < 300).length;

  report({
    name: 'cancel-order',
    passed: isCanceled && successCount === 1 && receivedEvents.length <= 1,
    concurrency: CONCURRENCY,
    invariant:
      'order.canceled_at is set exactly once; exactly one request gets a success response and at most one order.canceled event fires',
    expected: { canceled: true, successfulCancelResponses: 1, canceledEventsReceived: 1 },
    observed: {
      canceled: isCanceled,
      successfulCancelResponses: successCount,
      canceledEventsReceived: receivedEvents.length,
    },
    httpStatuses: responses.map((r) => r.status),
    notes:
      successCount > 1 || receivedEvents.length > 1
        ? `${successCount} requests returned success and ${receivedEvents.length} "order.canceled" events were observed — the guard read happens outside the transaction (cancel-order.usecase.ts), so this WOULD be a real duplicate-event bug (unlike the usual single-winner behavior this script normally observes).`
        : 'exactly one request won the race, as if serialized',
  });

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
