import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { FinalizeOrderUseCase } from '@/core/order/order/application/usecases/finalize-order/finalize-order.usecase';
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

describe('FinalizeOrderUseCase unit tests', () => {
  let sut: FinalizeOrderUseCase;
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
      tryFinish: jest.fn().mockResolvedValue(true),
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
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    orderEventsService = {
      emitOrderCreated: jest.fn(),
      emitOrderStatusChanged: jest.fn(),
      emitOrderFinished: jest.fn(),
    } as unknown as jest.Mocked<OrderEventsService>;

    sut = new FinalizeOrderUseCase(
      uow,
      orderRepository,
      statusRepository,
      loggedUserService,
      orderEventsService,
    );
  });

  it('should throw NotFoundError when the order does not belong to the establishment', async () => {
    orderRepository.findById.mockResolvedValueOnce(null);

    await expect(sut.execute({ orderId: Id.ensure().value })).rejects.toThrow(
      new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND),
    );

    expect(
      statusRepository.findFinalStatusByEstablishmentId,
    ).not.toHaveBeenCalled();
    expect(orderRepository.tryFinish).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderFinished).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the order is already on the final status', async () => {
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

    await expect(sut.execute({ orderId: order.id.value })).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED),
    );

    expect(orderRepository.tryFinish).not.toHaveBeenCalled();
    expect(orderEventsService.emitOrderFinished).not.toHaveBeenCalled();
  });

  it('should finalize the order, persist statusId and finishedAt, and emit the websocket event', async () => {
    const finalStatus = makeFinalStatus();
    const order = OrderDataBuilder({ establishmentId, orderNumber: 4 });
    const previousStatusId = order.statusId;
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findFinalStatusByEstablishmentId.mockResolvedValueOnce(
      finalStatus,
    );

    await sut.execute({ orderId: order.id.value });

    expect(order.statusId).toEqual(finalStatus.id);
    expect(order.finishedAt).toBeInstanceOf(Date);
    expect(orderRepository.tryFinish).toHaveBeenCalledWith(
      order,
      previousStatusId,
    );
    expect(orderEventsService.emitOrderFinished).toHaveBeenCalledWith(
      establishmentId.value,
      {
        id: order.id.value,
        orderNumber: 4,
        statusId: finalStatus.id.value,
        statusName: finalStatus.name,
        statusColor: finalStatus.color.value,
        finishedAt: order.finishedAt,
      },
    );
  });

  it('should reject with ORDER_ALREADY_FINISHED and emit nothing when another request finished the order first', async () => {
    const finalStatus = makeFinalStatus();
    const order = OrderDataBuilder({ establishmentId });
    orderRepository.findById.mockResolvedValueOnce(order);
    statusRepository.findFinalStatusByEstablishmentId.mockResolvedValueOnce(
      finalStatus,
    );
    orderRepository.tryFinish.mockResolvedValueOnce(false);
    const finished = OrderDataBuilder({ id: order.id.value, establishmentId });
    finished.finish(finalStatus.id);
    orderRepository.findById.mockResolvedValueOnce(finished);

    await expect(sut.execute({ orderId: order.id.value })).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED),
    );

    expect(orderEventsService.emitOrderFinished).not.toHaveBeenCalled();
  });
});
