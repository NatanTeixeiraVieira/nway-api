import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { CancelOrderUseCase } from '@/core/order/order/application/usecases/cancel-order/cancel-order.usecase';
import { OrderDataBuilder } from '@/core/order/order/domain/entities/testing/helpers/order-data-builder';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CancelOrderUseCase unit tests', () => {
  let sut: CancelOrderUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let orderRepository: jest.Mocked<OrderRepository>;
  let statusRepository: jest.Mocked<StatusRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let orderEventsService: jest.Mocked<OrderEventsService>;

  const establishmentId = Id.ensure();
  const customerId = Id.ensure();

  const makeCustomer = (): CustomerContext => ({
    id: customerId.value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  const makeStatus = (allowCancellation: boolean): Status =>
    Status.create({
      establishmentId,
      name: 'Em preparo',
      description: 'Pedido em preparo',
      color: '#3B82F6',
      allowCancellation,
      createdBy: Id.ensure(),
    });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    orderRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByIdAndCustomerId: jest.fn(),
      update: jest.fn(),
      tryCancel: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OrderRepository>;

    statusRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
      findSystemStatusByEstablishmentId: jest.fn(),
      findFinalStatusByEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<StatusRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    orderEventsService = {
      emitOrderCreated: jest.fn(),
      emitOrderStatusChanged: jest.fn(),
      emitOrderFinished: jest.fn(),
      emitOrderCanceled: jest.fn(),
    } as unknown as jest.Mocked<OrderEventsService>;

    sut = new CancelOrderUseCase(
      uow,
      orderRepository,
      statusRepository,
      loggedUserService,
      orderEventsService,
    );
  });

  it('should throw NotFoundError when the order does not belong to the authenticated customer', async () => {
    orderRepository.findByIdAndCustomerId.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ orderId: Id.ensure().value, reason: 'Mudei de ideia' }),
    ).rejects.toThrow(new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND));

    expect(statusRepository.findById).not.toHaveBeenCalled();
    expect(orderRepository.tryCancel).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderCanceled).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the order is already canceled', async () => {
    const order = OrderDataBuilder({
      establishmentId,
      customerId,
      canceledAt: new Date(),
      cancelationReason: 'Motivo anterior',
    });
    orderRepository.findByIdAndCustomerId.mockResolvedValueOnce(order);

    await expect(
      sut.execute({ orderId: order.id.value, reason: 'Novo motivo' }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_CANCELED),
    );

    expect(statusRepository.findById).not.toHaveBeenCalled();
    expect(orderRepository.tryCancel).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderCanceled).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the current status does not allow cancellation', async () => {
    const order = OrderDataBuilder({ establishmentId, customerId });
    const status = makeStatus(false);
    orderRepository.findByIdAndCustomerId.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(status);

    await expect(
      sut.execute({ orderId: order.id.value, reason: 'Mudei de ideia' }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_CANCELLATION_NOT_ALLOWED),
    );

    expect(orderRepository.tryCancel).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderCanceled).not.toHaveBeenCalled();
  });

  it('should cancel the order, persist cancelationReason/canceledAt without touching statusId, and emit the websocket event', async () => {
    const status = makeStatus(true);
    const order = OrderDataBuilder({
      establishmentId,
      customerId,
      orderNumber: 7,
      statusId: status.id,
    });
    const originalStatusId = order.statusId;
    orderRepository.findByIdAndCustomerId.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(status);

    await sut.execute({ orderId: order.id.value, reason: 'Mudei de ideia' });

    expect(order.statusId).toEqual(originalStatusId);
    expect(order.cancelationReason).toBe('Mudei de ideia');
    expect(order.canceledAt).toBeInstanceOf(Date);
    expect(orderRepository.tryCancel).toHaveBeenCalledWith(order, status.id);
    expect(orderEventsService.emitOrderCanceled).toHaveBeenCalledWith(
      establishmentId.value,
      {
        id: order.id.value,
        orderNumber: 7,
        canceledAt: order.canceledAt,
        cancelationReason: order.cancelationReason,
        statusId: status.id.value,
        statusName: status.name,
        statusColor: status.color.value,
      },
    );
  });

  it('should reject with ORDER_STATUS_CHANGED_CONCURRENTLY and emit nothing when the store moved the order on before the cancel landed', async () => {
    const status = makeStatus(true);
    const order = OrderDataBuilder({
      establishmentId,
      customerId,
      statusId: status.id,
    });
    orderRepository.findByIdAndCustomerId.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(status);
    orderRepository.tryCancel.mockResolvedValueOnce(false);
    orderRepository.findById.mockResolvedValueOnce(
      OrderDataBuilder({ id: order.id.value, establishmentId, customerId }),
    );

    await expect(
      sut.execute({ orderId: order.id.value, reason: 'Mudei de ideia' }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_STATUS_CHANGED_CONCURRENTLY),
    );

    expect(orderRepository.tryCancel).toHaveBeenCalledWith(order, status.id);
    expect(orderEventsService.emitOrderCanceled).not.toHaveBeenCalled();
  });
});
