import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { ChangeOrderStatusUseCase } from '@/core/order/order/application/usecases/change-order-status/change-order-status.usecase';
import { OrderDataBuilder } from '@/core/order/order/domain/entities/testing/helpers/order-data-builder';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ChangeOrderStatusUseCase unit tests', () => {
  let sut: ChangeOrderStatusUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let orderRepository: jest.Mocked<OrderRepository>;
  let statusRepository: jest.Mocked<StatusRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let orderEventsService: jest.Mocked<OrderEventsService>;

  const establishmentId = Id.ensure();

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId,
    roleName: 'Establishment Admin',
  });

  const makeStatus = (): Status =>
    Status.create({
      establishmentId,
      name: 'Em preparo',
      description: 'Pedido em preparo',
      color: '#3B82F6',
      allowCancellation: false,
      createdBy: Id.ensure(),
    });

  const makeFinalStatus = (): Status =>
    Status.createFinalStatus({
      establishmentId,
      name: 'Entregue',
      description: 'Seu pedido foi entregue',
      color: '#0EA5E9',
      allowCancellation: false,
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
      update: jest.fn(),
      tryChangeStatus: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OrderRepository>;

    statusRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
      findSystemStatusByEstablishmentId: jest.fn(),
      findFinalStatusByEstablishmentId: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<StatusRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    orderEventsService = {
      emitOrderCreated: jest.fn(),
      emitOrderStatusChanged: jest.fn(),
    } as unknown as jest.Mocked<OrderEventsService>;

    sut = new ChangeOrderStatusUseCase(
      uow,
      orderRepository,
      statusRepository,
      loggedUserService,
      orderEventsService,
    );
  });

  it('should throw NotFoundError when the order does not belong to the establishment', async () => {
    orderRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ orderId: Id.ensure().value, statusId: Id.ensure().value }),
    ).rejects.toThrow(new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND));

    expect(statusRepository.findById).not.toHaveBeenCalled();
    expect(orderRepository.tryChangeStatus).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderStatusChanged).not.toHaveBeenCalled();
  });

  it('should reject changing the status of an order already on the final status', async () => {
    const finalStatus = makeFinalStatus();
    const order = OrderDataBuilder({
      establishmentId,
      orderNumber: 4,
      statusId: finalStatus.id,
    });
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findFinalStatusByEstablishmentId.mockResolvedValueOnce(
      finalStatus,
    );

    await expect(
      sut.execute({ orderId: order.id.value, statusId: Id.ensure().value }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED),
    );

    expect(statusRepository.findById).not.toHaveBeenCalled();
    expect(orderRepository.tryChangeStatus).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderStatusChanged).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the target status does not belong to the establishment', async () => {
    const order = OrderDataBuilder({ establishmentId, orderNumber: 4 });
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ orderId: order.id.value, statusId: Id.ensure().value }),
    ).rejects.toThrow(
      new NotFoundError(OrderErrorCodeApp.ORDER_STATUS_NOT_FOUND),
    );

    expect(orderRepository.tryChangeStatus).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderStatusChanged).not.toHaveBeenCalled();
  });

  it('should change the order status, persist it and emit the websocket event', async () => {
    const order = OrderDataBuilder({ establishmentId, orderNumber: 4 });
    const previousStatusId = order.statusId;
    const status = makeStatus();
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(status);

    await sut.execute({ orderId: order.id.value, statusId: status.id.value });

    expect(order.statusId).toEqual(status.id);
    expect(orderRepository.tryChangeStatus).toHaveBeenCalledWith(
      order,
      previousStatusId,
    );
    expect(orderEventsService.emitOrderStatusChanged).toHaveBeenCalledWith(
      establishmentId.value,
      {
        id: order.id.value,
        orderNumber: 4,
        statusId: status.id.value,
        statusName: status.name,
        statusColor: status.color.value,
      },
    );
  });

  it('should reject with ORDER_ALREADY_CANCELED and emit nothing when the order was canceled after it was read', async () => {
    const order = OrderDataBuilder({ establishmentId });
    const previousStatusId = order.statusId;
    const status = makeStatus();
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findById.mockResolvedValueOnce(status);
    orderRepository.tryChangeStatus.mockResolvedValueOnce(false);
    const canceled = OrderDataBuilder({ id: order.id.value, establishmentId });
    canceled.cancel('Mudei de ideia');
    orderRepository.findById.mockResolvedValueOnce(canceled);

    await expect(
      sut.execute({ orderId: order.id.value, statusId: status.id.value }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_CANCELED),
    );

    expect(orderRepository.tryChangeStatus).toHaveBeenCalledWith(
      order,
      previousStatusId,
    );
    expect(orderEventsService.emitOrderStatusChanged).not.toHaveBeenCalled();
  });
});
