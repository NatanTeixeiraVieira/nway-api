import { DeliveryPriceErrorCodeApp } from '@/core/order/delivery-price/application/error/code/delivery-price-error-code-app';
import { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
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
  id: string;
};

export class DeleteDeliveryPriceUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly deliveryPriceRepository: DeliveryPriceRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const deliveryPrice = await this.deliveryPriceRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!deliveryPrice) {
      throw new NotFoundError(
        DeliveryPriceErrorCodeApp.DELIVERY_PRICE_NOT_FOUND,
      );
    }

    deliveryPrice.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (deliveryPrice.hasErrors()) {
      throw new EntityValidationError(deliveryPrice.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.deliveryPriceRepository.delete(deliveryPrice);
    });
  }
}
