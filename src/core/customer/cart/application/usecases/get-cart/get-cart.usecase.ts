import {
  CartItemCustomFieldView,
  CartQuery,
} from '@/core/customer/cart/application/queries/cart.query';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = void;

export type GetCartItemOutput = {
  id: string;
  productId: string;
  name: string;
  mainImageUrl: string | null;
  originalPrice: number;
  unitPrice: number;
  discountPercent: number | null;
  showOriginalPrice: boolean;
  quantity: number;
  subtotal: number;
  active: boolean;
  customFields: CartItemCustomFieldView[];
};

export type GetCartOutput = {
  establishment: { id: string; name: string; slug: string } | null;
  items: GetCartItemOutput[];
  itemCount: number;
  subtotal: number;
};

export class GetCartUseCase implements UseCase<Input, GetCartOutput> {
  constructor(
    private readonly cartQuery: CartQuery,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly storageService: StorageService,
  ) {}

  async execute(): Promise<GetCartOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const cart = await this.cartQuery.findCartByCustomerId(customerId);

    const items = cart.items.map((item) => {
      const activePromotion = computeActivePromotion(item);
      const unitPrice = activePromotion?.finalPrice ?? item.price;

      return {
        id: item.id,
        productId: item.productId,
        name: item.name,
        mainImageUrl: item.mainImagePath
          ? this.storageService.getUrl(item.mainImagePath)
          : null,
        originalPrice: item.price,
        unitPrice,
        discountPercent: activePromotion?.discountPercent ?? null,
        showOriginalPrice: activePromotion ? item.promotionShowOriginal : false,
        quantity: item.quantity,
        subtotal: Math.round(unitPrice * item.quantity * 100) / 100,
        active: item.active,
        customFields: item.customFields,
      };
    });

    const establishment = cart.establishmentId
      ? await this.establishmentQuery.findEstablishmentSettings(
          Id.ensure(cart.establishmentId),
        )
      : null;

    return {
      establishment: establishment
        ? {
            id: establishment.id,
            name: establishment.name,
            slug: establishment.slug,
          }
        : null,
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal:
        Math.round(
          items.reduce((total, item) => total + item.subtotal, 0) * 100,
        ) / 100,
    };
  }
}
