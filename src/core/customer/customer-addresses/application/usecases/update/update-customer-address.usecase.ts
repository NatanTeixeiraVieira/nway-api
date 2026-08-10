import { CustomerAddressErrorCodeApp } from '@/core/customer/customer-addresses/application/error/code/customer-address-error-code-app';
import {
  CustomerAddressOutput,
  CustomerAddressOutputMapper,
} from '@/core/customer/customer-addresses/application/outputs/customer-address.output';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { CityQuery } from '@/shared/application/queries/city.query';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  name: string;
  postalCode: string;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  cityId: string;
};

export class UpdateCustomerAddressUseCase implements UseCase<
  Input,
  CustomerAddressOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerAddressRepository: CustomerAddressRepository,
    private readonly cityQuery: CityQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly customerAddressOutputMapper: CustomerAddressOutputMapper,
  ) {}

  async execute(input: Input): Promise<CustomerAddressOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const address = await this.customerAddressRepository.findById(
      Id.ensure(input.id),
      customerId,
    );

    if (!address) {
      throw new NotFoundError(
        CustomerAddressErrorCodeApp.CUSTOMER_ADDRESS_NOT_FOUND,
      );
    }

    const cityId = Id.ensure(input.cityId);
    const city = await this.cityQuery.findById(cityId);

    if (!city) {
      throw new NotFoundError(ErrorCodeApp.CITY_NOT_FOUND);
    }

    address.update({
      name: input.name,
      postalCode: input.postalCode,
      street: input.street,
      streetNumber: input.streetNumber,
      complement: input.complement,
      neighborhood: input.neighborhood,
      cityId,
    });

    if (address.hasErrors()) {
      throw new EntityValidationError(address.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.customerAddressRepository.update(address);
    });

    return this.customerAddressOutputMapper.toOutput(address);
  }
}
