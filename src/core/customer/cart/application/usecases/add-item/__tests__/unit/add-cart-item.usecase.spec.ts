import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartProductQuery } from '@/core/customer/cart/application/queries/cart-product.query';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { AddCartItemUseCase } from '@/core/customer/cart/application/usecases/add-item/add-cart-item.usecase';
import { CartItemDataBuilder } from '@/core/customer/cart/domain/testing/helpers/cart-item-data-builder';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('AddCartItemUseCase unit tests', () => {
  let sut: AddCartItemUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let cartItemRepository: jest.Mocked<CartItemRepository>;
  let cartQuery: jest.Mocked<CartQuery>;
  let cartProductQuery: jest.Mocked<CartProductQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const makeCustomer = (): CustomerContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    cartItemRepository = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findEmptyAnswersByCustomerIdAndProductId: jest.fn(),
      findByCustomerId: jest.fn(),
      deleteAllByCustomerId: jest.fn(),
    } as unknown as jest.Mocked<CartItemRepository>;

    cartQuery = {
      findCartByCustomerId: jest.fn(),
      findCartEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<CartQuery>;

    cartProductQuery = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<CartProductQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new AddCartItemUseCase(
      uow,
      cartItemRepository,
      cartQuery,
      cartProductQuery,
      loggedUserService,
    );
  });

  it('should throw ConflictError when the product belongs to a different establishment than the current cart and replace was not requested', async () => {
    const currentEstablishmentId = Id.ensure();
    const productEstablishmentId = Id.ensure();

    cartProductQuery.findById.mockResolvedValueOnce({
      id: Id.ensure().value,
      establishmentId: productEstablishmentId.value,
      active: true,
    });
    cartQuery.findCartEstablishmentId.mockResolvedValueOnce(
      currentEstablishmentId,
    );

    await expect(sut.execute({ productId: Id.ensure().value })).rejects.toThrow(
      new ConflictError(CartErrorCodeApp.CART_ESTABLISHMENT_MISMATCH),
    );

    expect(cartItemRepository.deleteAllByCustomerId).not.toHaveBeenCalled();
    expect(cartItemRepository.create).not.toHaveBeenCalled();
  });

  it('should hard-replace the cart when the product belongs to a different establishment and replace was requested', async () => {
    const currentEstablishmentId = Id.ensure();
    const productEstablishmentId = Id.ensure();
    const productId = Id.ensure();

    cartProductQuery.findById.mockResolvedValueOnce({
      id: productId.value,
      establishmentId: productEstablishmentId.value,
      active: true,
    });
    cartQuery.findCartEstablishmentId.mockResolvedValueOnce(
      currentEstablishmentId,
    );

    await sut.execute({ productId: productId.value, replace: true });

    expect(uow.do).toHaveBeenCalledTimes(1);

    const deleteOrder =
      cartItemRepository.deleteAllByCustomerId.mock.invocationCallOrder[0];
    const createOrder = cartItemRepository.create.mock.invocationCallOrder[0];

    expect(cartItemRepository.deleteAllByCustomerId).toHaveBeenCalledTimes(1);
    expect(cartItemRepository.create).toHaveBeenCalledTimes(1);
    expect(deleteOrder).toBeLessThan(createOrder);
  });

  it('should increment the quantity of the existing empty-answers row for the same product', async () => {
    const productId = Id.ensure();
    const existingItem = CartItemDataBuilder({ quantity: 2, answers: [] });

    cartProductQuery.findById.mockResolvedValueOnce({
      id: productId.value,
      establishmentId: Id.ensure().value,
      active: true,
    });
    cartQuery.findCartEstablishmentId.mockResolvedValueOnce(null);
    cartItemRepository.findEmptyAnswersByCustomerIdAndProductId.mockResolvedValueOnce(
      existingItem,
    );

    await sut.execute({ productId: productId.value, quantity: 3 });

    expect(cartItemRepository.update).toHaveBeenCalledWith(existingItem);
    expect(existingItem.quantity).toBe(5);
    expect(cartItemRepository.create).not.toHaveBeenCalled();
  });

  it('should create a new empty-answers row when none exists for the product', async () => {
    const productId = Id.ensure();

    cartProductQuery.findById.mockResolvedValueOnce({
      id: productId.value,
      establishmentId: Id.ensure().value,
      active: true,
    });
    cartQuery.findCartEstablishmentId.mockResolvedValueOnce(null);
    cartItemRepository.findEmptyAnswersByCustomerIdAndProductId.mockResolvedValueOnce(
      null,
    );

    await sut.execute({ productId: productId.value });

    expect(cartItemRepository.update).not.toHaveBeenCalled();
    expect(cartItemRepository.create).toHaveBeenCalledTimes(1);
    const created = cartItemRepository.create.mock.calls[0][0];
    expect(created.answers).toEqual([]);
  });
});
