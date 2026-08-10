import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import {
  CustomerOutput,
  CustomerOutputMapper,
} from '@/core/customer/profile/application/outputs/customer.output';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = void;

export class FindCustomerProfileUseCase implements UseCase<
  Input,
  CustomerOutput
> {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly customerOutputMapper: CustomerOutputMapper,
  ) {}

  async execute(): Promise<CustomerOutput> {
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

    return this.customerOutputMapper.toOutput(customer);
  }
}
