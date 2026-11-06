import { CartErrorCodeApp } from '@/core/customer/cart/application/error/code/cart-error-code-app';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import {
  CartDeliveryQuote,
  CartDeliveryQuoteService,
} from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  postalCode?: string;
};

export class GetCartDeliveryQuoteUseCase implements UseCase<
  Input,
  CartDeliveryQuote
> {
  constructor(
    private readonly cartQuery: CartQuery,
    private readonly cartDeliveryQuoteService: CartDeliveryQuoteService,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<CartDeliveryQuote> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const establishmentId =
      await this.cartQuery.findCartEstablishmentId(customerId);

    if (!establishmentId) {
      throw new NotFoundError(CartErrorCodeApp.CART_EMPTY);
    }

    return this.cartDeliveryQuoteService.quote(
      customerId,
      establishmentId,
      input.postalCode,
    );
  }
}
