import { DeliveryPriceErrorCodeApp } from '@/core/order/delivery-price/application/error/code/delivery-price-error-code-app';
import {
  DeliveryPriceOutput,
  DeliveryPriceOutputMapper,
} from '@/core/order/delivery-price/application/outputs/delivery-price.output';
import { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  radiusKm: number;
  price: number;
};

export class UpdateDeliveryPriceUseCase implements UseCase<
  Input,
  DeliveryPriceOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly deliveryPriceRepository: DeliveryPriceRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly deliveryPriceOutputMapper: DeliveryPriceOutputMapper,
  ) {}

  async execute(input: Input): Promise<DeliveryPriceOutput> {
    const loggedUser = this.getLoggedUser();

    const id = Id.ensure(input.id);

    await this.validateDeliveryPriceExists(
      input.radiusKm,
      loggedUser.establishmentId,
      id,
    );

    const deliveryPrice = await this.deliveryPriceRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!deliveryPrice) {
      throw new NotFoundError(
        DeliveryPriceErrorCodeApp.DELIVERY_PRICE_NOT_FOUND,
      );
    }

    deliveryPrice.update({
      radiusKm: input.radiusKm,
      price: input.price,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (deliveryPrice.hasErrors()) {
      throw new EntityValidationError(deliveryPrice.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.deliveryPriceRepository.update(deliveryPrice);
    });

    return this.deliveryPriceOutputMapper.toOutput(deliveryPrice);
  }

  private getLoggedUser() {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return loggedUser;
  }

  private async validateDeliveryPriceExists(
    radiusKm: number,
    establishmentId: Id,
    excludeId: Id,
  ) {
    const deliveryPriceExists =
      await this.deliveryPriceRepository.existsByRadiusKmAndEstablishmentId(
        radiusKm,
        establishmentId,
        excludeId,
      );

    if (deliveryPriceExists) {
      throw new ConflictError(
        DeliveryPriceErrorCodeApp.DELIVERY_PRICE_RADIUS_KM_ALREADY_EXISTS,
      );
    }
  }
}
