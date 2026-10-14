import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { OrderDataBuilder } from '@/core/order/order/domain/entities/testing/helpers/order-data-builder';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CancelOrdersBySuspensionService unit tests', () => {
  let sut: CancelOrdersBySuspensionService;
  let uow: jest.Mocked<UnitOfWork>;
  let orderRepository: jest.Mocked<OrderRepository>;
  let statusRepository: jest.Mocked<StatusRepository>;
  let orderEventsService: jest.Mocked<OrderEventsService>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let mailService: jest.Mocked<MailService>;

  const establishmentId = Id.ensure();

  const finalStatus = Status.createFinalStatus({
    establishmentId,
    createdBy: Id.ensure(),
    name: 'Entregue',
    description: 'Pedido entregue',
    color: '#22C55E',
    allowCancellation: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    orderRepository = {
      findActiveByEstablishmentId: jest.fn(),
      update: jest.fn(),
      tryCancelBySystem: jest.fn().mockResolvedValue(true),
      create: jest.fn(),
      findById: jest.fn(),
      findByIdAndCustomerId: jest.fn(),
    } as unknown as jest.Mocked<OrderRepository>;

    statusRepository = {
      findFinalStatusByEstablishmentId: jest
        .fn()
        .mockResolvedValue(finalStatus),
      findById: jest.fn().mockResolvedValue(finalStatus),
    } as unknown as jest.Mocked<StatusRepository>;

    orderEventsService = {
      emitOrderCanceled: jest.fn(),
    } as unknown as jest.Mocked<OrderEventsService>;

    customerRepository = {
      findById: jest.fn().mockResolvedValue(CustomerDataBuilder()),
    } as unknown as jest.Mocked<CustomerRepository>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new CancelOrdersBySuspensionService(
      uow,
      orderRepository,
      statusRepository,
      orderEventsService,
      customerRepository,
      mailService,
    );
  });

  it('should cancel every active order and notify each customer, excluding orders already in the final status', async () => {
    const orders = [
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
    ];
    orderRepository.findActiveByEstablishmentId.mockResolvedValue(orders);

    await sut.execute(establishmentId);

    expect(orderRepository.findActiveByEstablishmentId).toHaveBeenCalledWith(
      establishmentId,
      finalStatus.id,
    );
    expect(orderRepository.tryCancelBySystem).toHaveBeenCalledTimes(2);
    for (const [updatedOrder] of orderRepository.tryCancelBySystem.mock.calls) {
      expect(updatedOrder.canceledAt).not.toBeNull();
      expect(updatedOrder.cancelationSource).toBe('system');
    }
    expect(mailService.sendMail).toHaveBeenCalledTimes(2);
  });

  it('should not let a failure canceling or notifying one order stop the others from being processed', async () => {
    const orders = [
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
    ];
    orderRepository.findActiveByEstablishmentId.mockResolvedValue(orders);
    orderRepository.tryCancelBySystem.mockRejectedValueOnce(
      new Error('db down'),
    );

    await sut.execute(establishmentId);

    expect(orderRepository.tryCancelBySystem).toHaveBeenCalledTimes(2);
  });

  it('should skip the event and the customer e-mail for an order that was closed concurrently', async () => {
    const orders = [
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
      OrderDataBuilder({ establishmentId, statusId: Id.ensure() }),
    ];
    orderRepository.findActiveByEstablishmentId.mockResolvedValue(orders);
    orderRepository.tryCancelBySystem.mockResolvedValueOnce(false);

    await sut.execute(establishmentId);

    expect(orderEventsService.emitOrderCanceled).toHaveBeenCalledTimes(1);
    expect(mailService.sendMail).toHaveBeenCalledTimes(1);
  });
});
