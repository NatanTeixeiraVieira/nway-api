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

export class SetDefaultCustomerAddressUseCase implements UseCase<
  Input,
  Output
> {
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

    const target = await this.customerAddressRepository.findById(
      Id.ensure(input.id),
      customerId,
    );

    if (!target) {
      throw new NotFoundError(
        CustomerAddressErrorCodeApp.CUSTOMER_ADDRESS_NOT_FOUND,
      );
    }

    if (target.isDefault) return;

    const currentDefault =
      await this.customerAddressRepository.findDefaultByCustomerId(customerId);

    await this.uow.do(async () => {
      if (currentDefault && !currentDefault.id.equals(target.id)) {
        currentDefault.unmarkAsDefault();
        await this.customerAddressRepository.update(currentDefault);
      }

      target.markAsDefault();
      await this.customerAddressRepository.update(target);
    });
  }
}
