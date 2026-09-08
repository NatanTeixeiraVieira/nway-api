// Correctness test for the orders WebSocket gateway's fan-out, not a
// throughput test (see ../scenarios/collaborator-socket-connect.yml for
// the connection-volume load scenario). OrdersGateway
// (nway-api/src/shared/infra/websockets/orders.gateway.ts) broadcasts
// order events to a single Socket.IO room per establishment
// (`establishment:<id>`) via `server.to(room).emit(...)`. This connects N
// collaborator sockets to that same room, triggers one real order via
// HTTP, and checks that ALL N sockets received the resulting
// `order.created` event.
//
// Run: pnpm --dir load-tests websocket:fanout

import { io, Socket } from 'socket.io-client';
import { loginCustomer, loginCollaborator, apiRequest } from '../concurrency/shared/http-client';
import { loadManifest } from '../concurrency/shared/manifest';
import { report } from '../concurrency/shared/report';

const ROUNDS = [10, 50, 100];
const CONNECT_TIMEOUT_MS = 8000;
const EVENT_WAIT_MS = 3000;

function socketUrlFromApiBaseUrl(): string {
  const apiBaseUrl =
    process.env.API_BASE_URL ?? `http://localhost:${process.env.PORT}/api/v1`;
  return apiBaseUrl.replace(/\/api\/v1\/?$/, '');
}

async function connectSockets(count: number, cookie: string, socketUrl: string) {
  const sockets: Socket[] = [];
  await Promise.all(
    Array.from({ length: count }, async () => {
      const socket = io(socketUrl, {
        transports: ['websocket'],
        extraHeaders: { Cookie: cookie },
        forceNew: true,
      });
      sockets.push(socket);
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('socket connect timeout')),
          CONNECT_TIMEOUT_MS,
        );
        socket.on('connect', () => {
          clearTimeout(timer);
          resolve();
        });
        socket.on('connect_error', (error) => {
          clearTimeout(timer);
          reject(error);
        });
      });
    }),
  );
  return sockets;
}

async function runRound(
  socketCount: number,
  collaboratorCookie: string,
  socketUrl: string,
  createOrder: () => Promise<string>,
) {
  console.log(`[fanout] round: ${socketCount} sockets`);

  const sockets = await connectSockets(socketCount, collaboratorCookie, socketUrl);

  const receivedBy = new Set<number>();
  let orderId: string | null = null;
  const firstReceivedAt: number[] = [];
  const startedAt = Date.now();

  sockets.forEach((socket, index) => {
    socket.on('order.created', (payload: { id: string }) => {
      if (orderId && payload.id !== orderId) return;
      if (!receivedBy.has(index)) {
        receivedBy.add(index);
        firstReceivedAt.push(Date.now() - startedAt);
      }
    });
  });

  orderId = await createOrder();

  await new Promise((resolve) => setTimeout(resolve, EVENT_WAIT_MS));

  sockets.forEach((socket) => socket.disconnect());

  const receivedCount = receivedBy.size;
  const maxLatencyMs = firstReceivedAt.length > 0 ? Math.max(...firstReceivedAt) : null;

  report({
    name: `websocket-fanout-${socketCount}`,
    passed: receivedCount === socketCount,
    concurrency: socketCount,
    invariant: 'every socket joined to the establishment room receives the order.created event',
    expected: socketCount,
    observed: receivedCount,
    notes: `orderId=${orderId}, maxLatencyMs=${maxLatencyMs ?? 'n/a'}`,
  });
}

async function main() {
  const manifest = loadManifest();
  const { collaboratorEmail, customerEmail, establishmentPaymentMethodId, productId } = {
    ...manifest.concurrency.cancelOrder,
  };
  const socketUrl = socketUrlFromApiBaseUrl();

  const collaboratorSession = await loginCollaborator(collaboratorEmail, manifest.password);

  const createOrder = async (): Promise<string> => {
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
        `[fanout] failed to create order: ${orderResponse.status} ${JSON.stringify(orderResponse.body)}`,
      );
    }
    return (orderResponse.body as { id: string }).id;
  };

  for (const socketCount of ROUNDS) {
    await runRound(socketCount, collaboratorSession.cookie, socketUrl, createOrder);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
