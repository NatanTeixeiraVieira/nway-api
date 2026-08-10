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
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
  email: string;
  phoneNumber: string | null;
  cpf?: string | null;
};

export class UpdateCustomerProfileUseCase implements UseCase<
  Input,
  CustomerOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly customerOutputMapper: CustomerOutputMapper,
  ) {}

  async execute(input: Input): Promise<CustomerOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const customer = await this.customerRepository.findById(customerId);

    if (!customer) {
      throw new NotFoundError(CustomerErrorCodeApp.CUSTOMER_NOT_FOUND);
    }

    const emailInUse = await this.customerRepository.existsByEmail(
      input.email.trim().toLowerCase(),
      customerId,
    );

    if (emailInUse) {
      throw new ConflictError(CustomerErrorCodeApp.EMAIL_ALREADY_IN_USE);
    }

    customer.update({
      name: input.name,
      email: input.email,
      phoneNumber: input.phoneNumber,
    });

    if (input.cpf && customer.cpf === null) {
      customer.setCpf(input.cpf);
    }

    if (customer.hasErrors()) {
      throw new EntityValidationError(customer.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.customerRepository.update(customer);
    });

    return this.customerOutputMapper.toOutput(customer);
  }
}
