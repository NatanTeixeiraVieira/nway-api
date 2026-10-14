import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { CancelOrderUseCase } from '@/core/order/order/application/usecases/cancel-order/cancel-order.usecase';
import { ChangeOrderStatusUseCase } from '@/core/order/order/application/usecases/change-order-status/change-order-status.usecase';
import { FinalizeOrderUseCase } from '@/core/order/order/application/usecases/finalize-order/finalize-order.usecase';
import { OrderTypeOrmRepository } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm.repository';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { StatusTypeOrmRepository } from '@/core/order/status/infra/database/typeorm/repositories/status-typeorm.repository';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { MailService } from '@/shared/application/services/mail.service';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { EventEmitter } from '@/shared/domain/events/event-emitter';
import { Id } from '@/shared/domain/vos/id.vo';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
import {
  createBarrier,
  createDeferred,
  pauseAfter,
} from '@/shared/infra/testing/integration/barrier';
import {
  createEstablishmentFixture,
  EstablishmentFixture,
  insertOrderFixture,
  removeEstablishmentFixture,
} from '@/shared/infra/testing/integration/establishment-fixture';
import {
  closeIntegrationDataSource,
  getIntegrationDataSource,
} from '@/shared/infra/testing/integration/integration-data-source';
import { DataSource } from 'typeorm';

const ITERATIONS = 20;

type OrderRow = {
  status_id: string;
  canceled_at: Date | null;
  finished_at: Date | null;
};

describe('Order transitions under concurrency (integration)', () => {
  let dataSource: DataSource;
  let fixture: EstablishmentFixture;

  beforeAll(async () => {
    dataSource = await getIntegrationDataSource();
    fixture = await createEstablishmentFixture(dataSource);
  });

  afterAll(async () => {
    if (fixture) await removeEstablishmentFixture(dataSource, fixture);
    await closeIntegrationDataSource();
  });

  const loggedUserService = (): LoggedUserService =>
    ({
      getLoggedUser: (context: string) =>
        context === Contexts.CUSTOMER
          ? {
              context,
              id: fixture.customerId,
              isEnabled: true,
              permissions: [],
            }
          : {
              context,
              id: fixture.collaboratorId,
              establishmentId: Id.ensure(fixture.establishmentId),
              roleName: 'ESTABLISHMENT_ADMIN',
              isEnabled: true,
              permissions: [],
            },
      setLoggedUser: jest.fn(),
    }) as unknown as LoggedUserService;

  const orderEvents = {
    emitOrderCreated: jest.fn(),
    emitOrderStatusChanged: jest.fn(),
    emitOrderFinished: jest.fn(),
    emitOrderCanceled: jest.fn(),
  } as unknown as OrderEventsService;

  // Every competitor gets its own repository/uow (request scope in the app)
  // and runs `pause` right after reading the order, which is how each test
  // pins down the interleaving it needs.
  const build = (pause: () => Promise<void>) => {
    const make = () => ({
      uow: new UnitOfWorkTypeOrm(new EventDispatcher(new EventEmitter())),
      orderRepository: pauseAfter(
        new OrderTypeOrmRepository(dataSource.getRepository(OrderSchema)),
        ['findById', 'findByIdAndCustomerId', 'findActiveByEstablishmentId'],
        pause,
      ),
      statusRepository: new StatusTypeOrmRepository(
        dataSource.getRepository(StatusSchema),
      ),
    });

    return {
      cancelOrder: () => {
        const d = make();
        return new CancelOrderUseCase(
          d.uow,
          d.orderRepository,
          d.statusRepository,
          loggedUserService(),
          orderEvents,
        );
      },
      changeStatus: () => {
        const d = make();
        return new ChangeOrderStatusUseCase(
          d.uow,
          d.orderRepository,
          d.statusRepository,
          loggedUserService(),
          orderEvents,
        );
      },
      finalize: () => {
        const d = make();
        return new FinalizeOrderUseCase(
          d.uow,
          d.orderRepository,
          d.statusRepository,
          loggedUserService(),
          orderEvents,
        );
      },
      cancelBySuspension: () => {
        const d = make();
        return new CancelOrdersBySuspensionService(
          d.uow,
          d.orderRepository,
          d.statusRepository,
          orderEvents,
          {
            findById: jest.fn().mockResolvedValue(null),
          } as unknown as CustomerRepository,
          { sendMail: jest.fn() } as unknown as MailService,
        );
      },
    };
  };

  const readOrder = async (orderId: string): Promise<OrderRow> => {
    const [row] = await dataSource.query<OrderRow[]>(
      `SELECT status_id, canceled_at, finished_at FROM orders WHERE id = $1`,
      [orderId],
    );
    return row;
  };

  const expectConflict = (result: PromiseSettledResult<void>) => {
    expect(result.status).toBe('rejected');
    const { reason } = result as PromiseRejectedResult;
    expect(reason).toBeInstanceOf(ConflictError);
    return (reason as ConflictError).message;
  };

  it('lets only one of a customer cancel and a status change win', async () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const orderId = await insertOrderFixture(
        dataSource,
        fixture,
        fixture.cancellableStatusId,
      );
      const competitors = build(createBarrier(2));

      const [cancel, change] = await Promise.allSettled([
        competitors.cancelOrder().execute({ orderId, reason: 'changed mind' }),
        competitors.changeStatus().execute({
          orderId,
          statusId: fixture.nonCancellableStatusId,
        }),
      ]);

      const order = await readOrder(orderId);

      if (cancel.status === 'fulfilled') {
        expect(expectConflict(change)).toBe(
          OrderErrorCodeApp.ORDER_ALREADY_CANCELED,
        );
        expect(order.canceled_at).not.toBeNull();
        expect(order.status_id).toBe(fixture.cancellableStatusId);
      } else {
        expect(change.status).toBe('fulfilled');
        expect(expectConflict(cancel)).toBe(
          OrderErrorCodeApp.ORDER_STATUS_CHANGED_CONCURRENTLY,
        );
        expect(order.canceled_at).toBeNull();
        expect(order.status_id).toBe(fixture.nonCancellableStatusId);
      }
    }
  });

  it('lets only one of a customer cancel and a finalize win', async () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const orderId = await insertOrderFixture(
        dataSource,
        fixture,
        fixture.cancellableStatusId,
      );
      const competitors = build(createBarrier(2));

      const [cancel, finalize] = await Promise.allSettled([
        competitors.cancelOrder().execute({ orderId, reason: 'changed mind' }),
        competitors.finalize().execute({ orderId }),
      ]);

      const order = await readOrder(orderId);

      if (cancel.status === 'fulfilled') {
        expect(expectConflict(finalize)).toBe(
          OrderErrorCodeApp.ORDER_ALREADY_CANCELED,
        );
        expect(order.canceled_at).not.toBeNull();
        expect(order.finished_at).toBeNull();
      } else {
        expect(finalize.status).toBe('fulfilled');
        expect(expectConflict(cancel)).toBe(
          OrderErrorCodeApp.ORDER_ALREADY_FINISHED,
        );
        expect(order.canceled_at).toBeNull();
        expect(order.finished_at).not.toBeNull();
        expect(order.status_id).toBe(fixture.finalStatusId);
      }
    }
  });

  it('never lets a status change undo a cancellation by suspension', async () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const orderId = await insertOrderFixture(
        dataSource,
        fixture,
        fixture.cancellableStatusId,
      );

      // The store reads the order, the platform then suspends the
      // establishment and cancels it, and only afterwards does the store's
      // stale write land - the ordering that used to resurrect the order.
      const changeHasRead = createDeferred();
      const suspensionDone = createDeferred();

      const change = build(async () => {
        changeHasRead.resolve();
        await suspensionDone.promise;
      })
        .changeStatus()
        .execute({ orderId, statusId: fixture.nonCancellableStatusId });
      const settledChange = Promise.allSettled([change]);

      await changeHasRead.promise;
      await build(async () => undefined)
        .cancelBySuspension()
        .execute(Id.ensure(fixture.establishmentId));
      suspensionDone.resolve();

      const [changeResult] = await settledChange;
      const order = await readOrder(orderId);

      expect(order.canceled_at).not.toBeNull();
      expect(order.status_id).toBe(fixture.cancellableStatusId);
      expect(expectConflict(changeResult)).toBe(
        OrderErrorCodeApp.ORDER_ALREADY_CANCELED,
      );
    }
  });
});
