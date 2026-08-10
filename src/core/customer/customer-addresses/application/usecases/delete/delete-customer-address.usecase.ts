import { CustomerAddressErrorCodeApp } from '@/core/customer/customer-addresses/application/error/code/customer-address-error-code-app';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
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
  id: string;
};

type Output = void;

export class DeleteCustomerAddressUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerAddressRepository: CustomerAddressRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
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

    const wasDefault = address.isDefault;

    await this.uow.do(async () => {
      address.delete();
      await this.customerAddressRepository.delete(address);

      if (!wasDefault) return;

      const [nextDefault] =
        await this.customerAddressRepository.findByCustomerId(customerId);

      if (!nextDefault) return;

      nextDefault.markAsDefault();
      await this.customerAddressRepository.update(nextDefault);
    });
  }
}
