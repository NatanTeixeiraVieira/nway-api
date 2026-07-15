import { DeliveryPriceErrorCodeApp } from '@/core/order/delivery-price/application/error/code/delivery-price-error-code-app';
import {
  DeliveryPriceOutput,
  DeliveryPriceOutputMapper,
} from '@/core/order/delivery-price/application/outputs/delivery-price.output';
import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  radiusKm: number;
  price: number;
};

export class CreateDeliveryPriceUseCase implements UseCase<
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
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const deliveryPriceExists =
      await this.deliveryPriceRepository.existsByRadiusKmAndEstablishmentId(
        input.radiusKm,
        loggedUser.establishmentId,
      );

    if (deliveryPriceExists) {
      throw new ConflictError(
        DeliveryPriceErrorCodeApp.DELIVERY_PRICE_RADIUS_KM_ALREADY_EXISTS,
      );
    }

    const deliveryPrice = DeliveryPrice.create({
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      radiusKm: input.radiusKm,
      price: input.price,
    });

    if (deliveryPrice.hasErrors()) {
      throw new EntityValidationError(deliveryPrice.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.deliveryPriceRepository.create(deliveryPrice);
    });

    return this.deliveryPriceOutputMapper.toOutput(deliveryPrice);
  }
}
