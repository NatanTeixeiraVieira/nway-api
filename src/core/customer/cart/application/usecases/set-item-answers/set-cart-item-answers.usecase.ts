import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartProductQuery } from '@/core/customer/cart/application/queries/cart-product.query';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type InputAnswer = {
  customFieldId: string;
  answerText?: string | null;
  answerOptionId?: string | null;
};

type Input = {
  cartItemId: string;
  answers: InputAnswer[];
};

type Output = void;

export class SetCartItemAnswersUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly cartItemRepository: CartItemRepository,
    private readonly cartProductQuery: CartProductQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const cartItem = await this.cartItemRepository.findById(
      Id.ensure(input.cartItemId),
    );

    if (!cartItem || cartItem.customerId.value !== customerId.value) {
      throw new NotFoundError(CartErrorCodeApp.CART_ITEM_NOT_FOUND);
    }

    const validFields = await this.cartProductQuery.findCustomFieldsByProductId(
      cartItem.productId,
    );
    const validFieldsById = new Map(
      validFields.map((field) => [field.id, field]),
    );

    for (const answer of input.answers) {
      const field = validFieldsById.get(answer.customFieldId);

      if (!field) {
        throw new BadRequestError(CartErrorCodeApp.CUSTOM_FIELD_ANSWER_INVALID);
      }

      if (field.fieldType === 'text' && !answer.answerText?.trim()) {
        throw new BadRequestError(CartErrorCodeApp.CUSTOM_FIELD_ANSWER_INVALID);
      }

      if (
        field.fieldType === 'radio' &&
        (!answer.answerOptionId ||
          !field.options.some((option) => option.id === answer.answerOptionId))
      ) {
        throw new BadRequestError(CartErrorCodeApp.CUSTOM_FIELD_ANSWER_INVALID);
      }
    }

    cartItem.setAnswers(
      input.answers.map((answer) => ({
        customFieldId: Id.ensure(answer.customFieldId),
        answerText: answer.answerText ?? null,
        answerOptionId: answer.answerOptionId
          ? Id.ensure(answer.answerOptionId)
          : null,
      })),
    );

    await this.uow.do(async () => {
      await this.cartItemRepository.update(cartItem);
    });
  }
}
