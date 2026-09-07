import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  cartItemId: string;
  action: 'increment' | 'decrement';
};

type Output = void;

export class UpdateCartItemQuantityUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly cartItemRepository: CartItemRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const item = await this.cartItemRepository.findById(
      Id.ensure(input.cartItemId),
    );

    if (!item || item.customerId.value !== customerId.value) {
      throw new NotFoundError(CartErrorCodeApp.CART_ITEM_NOT_FOUND);
    }

    if (input.action === 'increment') {
      item.increaseQuantity();
    } else {
      item.decreaseQuantity();
    }

    // The request carries no quantity, so MAX_ITEM_QUANTITY is the only thing
    // standing between repeated increments and an order line that overflows
    // the numeric(10,2) column at checkout.
    if (item.hasErrors()) {
      throw new EntityValidationError(item.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.cartItemRepository.update(item);
    });
  }
}
