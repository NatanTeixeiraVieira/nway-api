import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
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

type Input = undefined;

export class DeactivateCustomerAccountUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customer = await this.customerRepository.findById(
      Id.ensure(loggedUser.id),
    );

    if (!customer) {
      throw new NotFoundError(CustomerErrorCodeApp.CUSTOMER_NOT_FOUND);
    }

    customer.deactivate();

    await this.uow.do(async () => {
      await this.customerRepository.update(customer);
    });
  }
}
