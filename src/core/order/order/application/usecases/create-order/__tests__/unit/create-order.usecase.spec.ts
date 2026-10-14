import {
  CartItemCustomFieldView,
  CartQuery,
  CartView,
} from '@/core/customer/cart/application/queries/cart.query';
import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CustomerAddressDataBuilder } from '@/core/customer/customer-addresses/domain/testing/helpers/customer-address-data-builder';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { WeekdaysMapper } from '@/core/establishment/company/domain/vos/weekday.vo';
import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { CreateOrderUseCase } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { OrderItemRepository } from '@/core/order/order/domain/repositories/order-item.repository';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { CityQuery } from '@/shared/application/queries/city.query';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreateOrderUseCase unit tests', () => {
  let sut: CreateOrderUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let cartQuery: jest.Mocked<CartQuery>;
  let cartItemRepository: jest.Mocked<CartItemRepository>;
  let customerAddressRepository: jest.Mocked<CustomerAddressRepository>;
  let cityQuery: jest.Mocked<CityQuery>;
  let cartDeliveryQuoteService: jest.Mocked<CartDeliveryQuoteService>;
  let paymentMethodRepository: jest.Mocked<PaymentMethodRepository>;
  let statusRepository: jest.Mocked<StatusRepository>;
  let orderRepository: jest.Mocked<OrderRepository>;
  let orderItemRepository: jest.Mocked<OrderItemRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let orderEventsService: jest.Mocked<OrderEventsService>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;

  const customerId = Id.ensure();
  const establishmentId = Id.ensure();

  const makeCustomer = (): CustomerContext => ({
    id: customerId.value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  const makeCart = (
    customFields: CartItemCustomFieldView[] = [],
  ): CartView => ({
    establishmentId: establishmentId.value,
    items: [
      {
        id: Id.ensure().value,
        productId: Id.ensure().value,
        name: 'Produto Teste',
        mainImagePath: null,
        price: 50,
        promotionType: null,
        promotionValue: null,
        promotionShowOriginal: false,
        promotionActive: false,
        promotionStartAt: null,
        promotionEndAt: null,
        quantity: 2,
        active: true,
        customFields,
      },
    ],
  });

  const makeAlwaysOpenEstablishment = () => {
    const establishment = EstablishmentDataBuilder({ active: true });

    Object.keys(WeekdaysMapper).forEach((weekdayId) => {
      establishment.addOpeningHour({
        addedBy: Id.ensure(),
        weekdayId,
        startDate: '00:00',
        endDate: '23:59:59',
      });
    });

    return establishment;
  };

  const makeSystemStatus = (): Status =>
    Status.createSystemStatus({
      establishmentId,
      createdBy: Id.ensure(),
      name: 'Pedido Confirmado',
      description: 'Seu pedido foi confirmado',
      color: '#22C55E',
      allowCancellation: true,
    });

  const makePaymentMethod = (): PaymentMethod =>
    PaymentMethod.create({
      establishmentId,
      name: 'Pix',
      code: 'pix',
      createdBy: Id.ensure(),
    });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    cartQuery = {
      findCartByCustomerId: jest.fn().mockResolvedValue(makeCart()),
      findCartEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<CartQuery>;

    cartItemRepository = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findEmptyAnswersByCustomerIdAndProductId: jest.fn(),
      findByCustomerId: jest.fn(),
      deleteAllByCustomerId: jest.fn(),
    } as unknown as jest.Mocked<CartItemRepository>;

    customerAddressRepository = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findByCustomerId: jest.fn(),
      findDefaultByCustomerId: jest
        .fn()
        .mockResolvedValue(
          CustomerAddressDataBuilder({ customerId, isDefault: true }),
        ),
    } as unknown as jest.Mocked<CustomerAddressRepository>;

    cityQuery = {
      findById: jest.fn(),
      findByNameAndUf: jest.fn(),
    } as unknown as jest.Mocked<CityQuery>;

    cartDeliveryQuoteService = {
      quote: jest.fn(),
      quoteForAddress: jest
        .fn()
        .mockResolvedValue({ available: true, price: 10 }),
    } as unknown as jest.Mocked<CartDeliveryQuoteService>;

    paymentMethodRepository = {
      findById: jest.fn().mockResolvedValue(makePaymentMethod()),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<PaymentMethodRepository>;

    statusRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
      findSystemStatusByEstablishmentId: jest
        .fn()
        .mockResolvedValue(makeSystemStatus()),
    } as unknown as jest.Mocked<StatusRepository>;

    orderRepository = {
      create: jest.fn(),
      nextOrderNumber: jest.fn().mockResolvedValue(1),
    } as unknown as jest.Mocked<OrderRepository>;

    orderItemRepository = {
      create: jest.fn(),
    } as unknown as jest.Mocked<OrderItemRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    orderEventsService = {
      emitOrderCreated: jest.fn(),
    } as unknown as jest.Mocked<OrderEventsService>;

    establishmentRepository = {
      findById: jest.fn().mockResolvedValue(makeAlwaysOpenEstablishment()),
      create: jest.fn(),
      update: jest.fn(),
      trySuspend: jest.fn(),
      tryRemoveSuspension: jest.fn(),
      tryExpireDueSuspensions: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    sut = new CreateOrderUseCase(
      uow,
      cartQuery,
      cartItemRepository,
      customerAddressRepository,
      cityQuery,
      cartDeliveryQuoteService,
      paymentMethodRepository,
      statusRepository,
      orderRepository,
      orderItemRepository,
      loggedUserService,
      orderEventsService,
      establishmentRepository,
    );
  });

  it('should throw ConflictError when the resolved address is outside every delivery-radius tier', async () => {
    cartDeliveryQuoteService.quoteForAddress.mockResolvedValueOnce({
      available: false,
      price: null,
    });

    await expect(
      sut.execute({ establishmentPaymentMethodId: Id.ensure().value }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.DELIVERY_NOT_AVAILABLE_FOR_ADDRESS),
    );

    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the establishment is closed at order time', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({ active: true, openingHours: [] }),
    );

    await expect(
      sut.execute({ establishmentPaymentMethodId: Id.ensure().value }),
    ).rejects.toThrow(
      new ConflictError(OrderErrorCodeApp.ESTABLISHMENT_CLOSED),
    );

    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it('should not clear the cart when a step inside the order transaction fails', async () => {
    orderItemRepository.create.mockRejectedValueOnce(new Error('db error'));

    await expect(
      sut.execute({ establishmentPaymentMethodId: Id.ensure().value }),
    ).rejects.toThrow('db error');

    expect(cartItemRepository.deleteAllByCustomerId).not.toHaveBeenCalled();
  });

  it("should assign the establishment's system status as the order's initial status", async () => {
    const systemStatus = makeSystemStatus();
    statusRepository.findSystemStatusByEstablishmentId.mockResolvedValueOnce(
      systemStatus,
    );

    await sut.execute({ establishmentPaymentMethodId: Id.ensure().value });

    expect(orderRepository.create).toHaveBeenCalledTimes(1);
    const createdOrder = orderRepository.create.mock.calls[0][0] as Order;
    expect(createdOrder.statusId).toEqual(systemStatus.id);
  });

  it('should throw BadRequestError when a cart item has an unanswered required custom field', async () => {
    cartQuery.findCartByCustomerId.mockResolvedValueOnce(
      makeCart([
        {
          id: Id.ensure().value,
          label: 'Tamanho',
          fieldType: 'radio',
          required: true,
          displayOrder: 0,
          options: [{ id: Id.ensure().value, label: 'G', displayOrder: 0 }],
          currentAnswer: null,
        },
      ]),
    );

    await expect(
      sut.execute({ establishmentPaymentMethodId: Id.ensure().value }),
    ).rejects.toThrow(
      new BadRequestError(OrderErrorCodeApp.CUSTOM_FIELD_ANSWERS_REQUIRED),
    );

    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it('should not block when a non-required custom field has no answer', async () => {
    cartQuery.findCartByCustomerId.mockResolvedValueOnce(
      makeCart([
        {
          id: Id.ensure().value,
          label: 'Observação',
          fieldType: 'text',
          required: false,
          displayOrder: 0,
          options: [],
          currentAnswer: null,
        },
      ]),
    );

    await sut.execute({ establishmentPaymentMethodId: Id.ensure().value });

    expect(orderRepository.create).toHaveBeenCalledTimes(1);
  });

  it("should snapshot a radio answer's resolved option label, not its id", async () => {
    const optionId = Id.ensure().value;

    cartQuery.findCartByCustomerId.mockResolvedValueOnce(
      makeCart([
        {
          id: Id.ensure().value,
          label: 'Tamanho',
          fieldType: 'radio',
          required: true,
          displayOrder: 0,
          options: [{ id: optionId, label: 'Grande', displayOrder: 0 }],
          currentAnswer: { answerText: null, answerOptionId: optionId },
        },
      ]),
    );

    await sut.execute({ establishmentPaymentMethodId: Id.ensure().value });

    const createdItem = orderItemRepository.create.mock.calls[0][0];
    expect(createdItem.answers).toHaveLength(1);
    expect(createdItem.answers[0].fieldLabel).toBe('Tamanho');
    expect(createdItem.answers[0].answerValue).toBe('Grande');
  });

  it("should snapshot a text answer's raw value", async () => {
    cartQuery.findCartByCustomerId.mockResolvedValueOnce(
      makeCart([
        {
          id: Id.ensure().value,
          label: 'Observação',
          fieldType: 'text',
          required: true,
          displayOrder: 0,
          options: [],
          currentAnswer: { answerText: 'Sem cebola', answerOptionId: null },
        },
      ]),
    );

    await sut.execute({ establishmentPaymentMethodId: Id.ensure().value });

    const createdItem = orderItemRepository.create.mock.calls[0][0];
    expect(createdItem.answers).toHaveLength(1);
    expect(createdItem.answers[0].fieldLabel).toBe('Observação');
    expect(createdItem.answers[0].answerValue).toBe('Sem cebola');
  });
});
