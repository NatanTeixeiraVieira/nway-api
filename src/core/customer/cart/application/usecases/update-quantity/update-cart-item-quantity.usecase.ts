import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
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
    const productId = Id.ensure(input.productId);

    const item = await this.cartItemRepository.findByCustomerIdAndProductId(
      customerId,
      productId,
    );

    if (!item) {
      throw new NotFoundError(CartErrorCodeApp.CART_ITEM_NOT_FOUND);
    }

    if (input.action === 'increment') {
      item.increaseQuantity();
    } else {
      item.decreaseQuantity();
    }

    await this.uow.do(async () => {
      await this.cartItemRepository.update(item);
    });
  }
}
