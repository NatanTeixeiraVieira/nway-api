import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { OrderItemRepository } from '@/core/order/order/domain/repositories/order-item.repository';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { CityQuery } from '@/shared/application/queries/city.query';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type NewAddressInput = {
  name: string;
  postalCode: string;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  cityId: string;
};

type Input = {
  establishmentPaymentMethodId: string;
  newAddress?: NewAddressInput | null;
};

export type CreateOrderOutput = {
  id: string;
  orderNumber: number;
  newAddressId: string | null;
};

export class CreateOrderUseCase implements UseCase<Input, CreateOrderOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly cartQuery: CartQuery,
    private readonly cartItemRepository: CartItemRepository,
    private readonly customerAddressRepository: CustomerAddressRepository,
    private readonly cityQuery: CityQuery,
    private readonly cartDeliveryQuoteService: CartDeliveryQuoteService,
    private readonly paymentMethodRepository: PaymentMethodRepository,
    private readonly statusRepository: StatusRepository,
    private readonly orderRepository: OrderRepository,
    private readonly orderItemRepository: OrderItemRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly orderEventsService: OrderEventsService,
    private readonly establishmentRepository: EstablishmentRepository,
  ) {}

  async execute(input: Input): Promise<CreateOrderOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const cart = await this.cartQuery.findCartByCustomerId(customerId);

    if (!cart.establishmentId || cart.items.length === 0) {
      throw new NotFoundError(CartErrorCodeApp.CART_EMPTY);
    }

    const establishmentId = Id.ensure(cart.establishmentId);

    const establishment =
      await this.establishmentRepository.findById(establishmentId);

    if (!establishment || !establishment.isEnabled()) {
      throw new ConflictError(OrderErrorCodeApp.ESTABLISHMENT_SUSPENDED);
    }

    if (!establishment.isOpenNow()) {
      throw new ConflictError(OrderErrorCodeApp.ESTABLISHMENT_CLOSED);
    }

    const { address, newAddress } = await this.resolveAddress(
      customerId,
      input.newAddress,
    );

    const quote = await this.cartDeliveryQuoteService.quoteForAddress(
      address,
      establishmentId,
    );

    if (!quote.available || quote.price == null) {
      throw new ConflictError(
        OrderErrorCodeApp.DELIVERY_NOT_AVAILABLE_FOR_ADDRESS,
      );
    }

    const paymentMethod = await this.paymentMethodRepository.findById(
      Id.ensure(input.establishmentPaymentMethodId),
      establishmentId,
    );

    if (!paymentMethod || !paymentMethod.active) {
      throw new NotFoundError(
        OrderErrorCodeApp.ESTABLISHMENT_PAYMENT_METHOD_NOT_FOUND,
      );
    }

    const systemStatus =
      await this.statusRepository.findSystemStatusByEstablishmentId(
        establishmentId,
      );

    if (!systemStatus) {
      throw new NotFoundError(OrderErrorCodeApp.SYSTEM_STATUS_NOT_FOUND);
    }

    // A product can be deactivated between going into the cart and checkout;
    // add-cart-item only guards the moment it is added.
    const hasUnavailableItem = cart.items.some((item) => !item.active);

    if (hasUnavailableItem) {
      throw new ConflictError(OrderErrorCodeApp.PRODUCT_NO_LONGER_AVAILABLE);
    }

    const hasMissingRequiredAnswer = cart.items.some((item) =>
      item.customFields.some((field) => field.required && !field.currentAnswer),
    );

    if (hasMissingRequiredAnswer) {
      throw new BadRequestError(
        OrderErrorCodeApp.CUSTOM_FIELD_ANSWERS_REQUIRED,
      );
    }

    const pricedItems = cart.items.map((item) => {
      const activePromotion = computeActivePromotion(item);
      const unitPrice = activePromotion?.finalPrice ?? item.price;
      const totalValue = Math.round(unitPrice * item.quantity * 100) / 100;

      const customFieldAnswers = item.customFields
        .filter((field) => field.currentAnswer)
        .map((field) => ({
          fieldLabel: field.label,
          answerValue:
            field.currentAnswer!.answerText ??
            field.options.find(
              (option) => option.id === field.currentAnswer!.answerOptionId,
            )!.label,
        }));

      return {
        productId: item.productId,
        productName: item.name,
        quantity: item.quantity,
        unitPrice,
        totalValue,
        customFieldAnswers,
      };
    });

    const value =
      Math.round(
        pricedItems.reduce((total, item) => total + item.totalValue, 0) * 100,
      ) / 100;

    const order = Order.create({
      establishmentId,
      customerId,
      statusId: systemStatus.id,
      value,
      deliveryValue: quote.price,
      establishmentPaymentMethodId: paymentMethod.id,
      deliveryPostalCode: address.postalCode.value,
      deliveryStreet: address.street,
      deliveryStreetNumber: address.streetNumber,
      deliveryComplement: address.complement,
      deliveryNeighborhood: address.neighborhood,
      deliveryCityId: address.cityId,
    });

    if (order.hasErrors()) {
      throw new EntityValidationError(order.notification.toJSON());
    }

    const orderItems = pricedItems.map((item) =>
      OrderItem.create({
        orderId: order.id,
        productId: Id.ensure(item.productId),
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        customFieldAnswers: item.customFieldAnswers,
      }),
    );

    await this.uow.do(async () => {
      if (newAddress) {
        await this.customerAddressRepository.create(newAddress);
      }

      order.assignOrderNumber(
        await this.orderRepository.nextOrderNumber(establishmentId),
      );

      await this.orderRepository.create(order);

      for (const orderItem of orderItems) {
        await this.orderItemRepository.create(orderItem);
      }

      await this.cartItemRepository.deleteAllByCustomerId(customerId);
    });

    this.orderEventsService.emitOrderCreated(establishmentId.value, {
      id: order.id.value,
      orderNumber: order.orderNumber!,
      finalValue: order.finalValue,
      statusId: order.statusId.value,
      createdAt: order.audit!.createdAt,
    });

    return {
      id: order.id.value,
      orderNumber: order.orderNumber!,
      newAddressId: newAddress?.id.value ?? null,
    };
  }

  private async resolveAddress(
    customerId: Id,
    newAddressInput?: NewAddressInput | null,
  ): Promise<{ address: CustomerAddress; newAddress: CustomerAddress | null }> {
    const defaultAddress =
      await this.customerAddressRepository.findDefaultByCustomerId(customerId);

    if (defaultAddress) {
      return { address: defaultAddress, newAddress: null };
    }

    if (!newAddressInput) {
      throw new BadRequestError(OrderErrorCodeApp.ADDRESS_REQUIRED);
    }

    const cityId = Id.ensure(newAddressInput.cityId);
    const city = await this.cityQuery.findById(cityId);

    if (!city) {
      throw new NotFoundError(ErrorCodeApp.CITY_NOT_FOUND);
    }

    const address = CustomerAddress.create({
      customerId,
      name: newAddressInput.name,
      postalCode: newAddressInput.postalCode,
      street: newAddressInput.street,
      streetNumber: newAddressInput.streetNumber,
      complement: newAddressInput.complement,
      neighborhood: newAddressInput.neighborhood,
      cityId,
      isDefault: false,
    });

    if (address.hasErrors()) {
      throw new EntityValidationError(address.notification.toJSON());
    }

    return { address, newAddress: address };
  }
}
