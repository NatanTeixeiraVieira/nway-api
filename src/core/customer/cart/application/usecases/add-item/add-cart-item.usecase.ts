import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartProductQuery } from '@/core/customer/cart/application/queries/cart-product.query';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
  quantity?: number;
  replace?: boolean;
};

type Output = void;

export class AddCartItemUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly cartItemRepository: CartItemRepository,
    private readonly cartQuery: CartQuery,
    private readonly cartProductQuery: CartProductQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const productId = Id.ensure(input.productId);
    const quantity = input.quantity ?? 1;

    const product = await this.cartProductQuery.findById(productId);

    if (!product || !product.active) {
      throw new NotFoundError(CartErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    const currentEstablishmentId =
      await this.cartQuery.findCartEstablishmentId(customerId);

    const establishmentDiverges =
      currentEstablishmentId != null &&
      currentEstablishmentId.value !== product.establishmentId;

    if (establishmentDiverges) {
      if (!input.replace) {
        throw new ConflictError(CartErrorCodeApp.CART_ESTABLISHMENT_MISMATCH);
      }

      await this.uow.do(async () => {
        await this.cartItemRepository.deleteAllByCustomerId(customerId);
        await this.cartItemRepository.create(
          CartItem.create({ customerId, productId, quantity }),
        );
      });

      return;
    }

    const existingItem =
      await this.cartItemRepository.findEmptyAnswersByCustomerIdAndProductId(
        customerId,
        productId,
      );

    await this.uow.do(async () => {
      if (existingItem) {
        existingItem.addQuantity(quantity);
        await this.cartItemRepository.update(existingItem);
        return;
      }

      await this.cartItemRepository.create(
        CartItem.create({ customerId, productId, quantity }),
      );
    });
  }
}
