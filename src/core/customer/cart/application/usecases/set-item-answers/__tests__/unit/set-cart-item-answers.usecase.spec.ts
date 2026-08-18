import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartProductQuery } from '@/core/customer/cart/application/queries/cart-product.query';
import { SetCartItemAnswersUseCase } from '@/core/customer/cart/application/usecases/set-item-answers/set-cart-item-answers.usecase';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartItemDataBuilder } from '@/core/customer/cart/domain/testing/helpers/cart-item-data-builder';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('SetCartItemAnswersUseCase unit tests', () => {
  let sut: SetCartItemAnswersUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let cartItemRepository: jest.Mocked<CartItemRepository>;
  let cartProductQuery: jest.Mocked<CartProductQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const customerId = Id.ensure();

  const makeCustomer = (): CustomerContext => ({
    id: customerId.value,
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

    cartProductQuery = {
      findById: jest.fn(),
      findCustomFieldsByProductId: jest.fn(),
    } as unknown as jest.Mocked<CartProductQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new SetCartItemAnswersUseCase(
      uow,
      cartItemRepository,
      cartProductQuery,
      loggedUserService,
    );
  });

  it('should throw NotFoundError when the cart item does not belong to the logged customer', async () => {
    const item = CartItemDataBuilder({ customerId: Id.ensure() });
    cartItemRepository.findById.mockResolvedValueOnce(item);

    await expect(
      sut.execute({ cartItemId: item.id.value, answers: [] }),
    ).rejects.toThrow(new NotFoundError(CartErrorCodeApp.CART_ITEM_NOT_FOUND));

    expect(cartItemRepository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the cart item does not exist', async () => {
    cartItemRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ cartItemId: Id.ensure().value, answers: [] }),
    ).rejects.toThrow(new NotFoundError(CartErrorCodeApp.CART_ITEM_NOT_FOUND));
  });

  it('should throw BadRequestError when a radio answer references an option that does not belong to the field', async () => {
    const item = CartItemDataBuilder({ customerId });
    const fieldId = Id.ensure().value;
    const validOptionId = Id.ensure().value;
    const invalidOptionId = Id.ensure().value;

    cartItemRepository.findById.mockResolvedValueOnce(item);
    cartProductQuery.findCustomFieldsByProductId.mockResolvedValueOnce([
      { id: fieldId, fieldType: 'radio', options: [{ id: validOptionId }] },
    ]);

    await expect(
      sut.execute({
        cartItemId: item.id.value,
        answers: [{ customFieldId: fieldId, answerOptionId: invalidOptionId }],
      }),
    ).rejects.toThrow(
      new BadRequestError(CartErrorCodeApp.CUSTOM_FIELD_ANSWER_INVALID),
    );

    expect(cartItemRepository.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestError when a text answer is empty', async () => {
    const item = CartItemDataBuilder({ customerId });
    const fieldId = Id.ensure().value;

    cartItemRepository.findById.mockResolvedValueOnce(item);
    cartProductQuery.findCustomFieldsByProductId.mockResolvedValueOnce([
      { id: fieldId, fieldType: 'text', options: [] },
    ]);

    await expect(
      sut.execute({
        cartItemId: item.id.value,
        answers: [{ customFieldId: fieldId, answerText: '   ' }],
      }),
    ).rejects.toThrow(
      new BadRequestError(CartErrorCodeApp.CUSTOM_FIELD_ANSWER_INVALID),
    );
  });

  it('should replace the cart item answers and persist through update()', async () => {
    const item = CartItemDataBuilder({ customerId });
    const textFieldId = Id.ensure().value;
    const radioFieldId = Id.ensure().value;
    const optionId = Id.ensure().value;

    cartItemRepository.findById.mockResolvedValueOnce(item);
    cartProductQuery.findCustomFieldsByProductId.mockResolvedValueOnce([
      { id: textFieldId, fieldType: 'text', options: [] },
      { id: radioFieldId, fieldType: 'radio', options: [{ id: optionId }] },
    ]);

    await sut.execute({
      cartItemId: item.id.value,
      answers: [
        { customFieldId: textFieldId, answerText: 'Sem cebola' },
        { customFieldId: radioFieldId, answerOptionId: optionId },
      ],
    });

    expect(item.answers).toHaveLength(2);
    expect(cartItemRepository.update).toHaveBeenCalledWith(item);
  });
});
