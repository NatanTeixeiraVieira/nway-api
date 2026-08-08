import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import {
  CustomerOutput,
  CustomerOutputMapper,
} from '@/core/customer/profile/application/outputs/customer.output';
import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = {
  name: string;
  email: string;
  password: string;
};

export class RegisterCustomerUseCase implements UseCase<Input, CustomerOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly customerOutputMapper: CustomerOutputMapper,
    private readonly authService: AuthService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  async execute(input: Input): Promise<CustomerOutput> {
    const customerExists = await this.customerRepository.existsByEmail(
      input.email,
    );

    if (customerExists) {
      throw new ConflictError(CustomerErrorCodeApp.EMAIL_ALREADY_IN_USE);
    }

    const customer = Customer.register({
      name: input.name,
      email: input.email,
    });

    if (customer.hasErrors()) {
      throw new EntityValidationError(customer.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.customerRepository.create(customer);
      await this.authService.createAuthUser({
        emailVerified: false,
        enabled: customer.active,
        email: input.email,
        password: input.password,
      });
      try {
        await this.authService.sendVerificationEmail(input.email, {
          redirectUri: `${this.envConfigService.getOrigin()}/customer/login`,
        });
      } catch (error) {
        await this.authService.deleteAuthUser(input.email);
        throw error;
      }
    });

    return this.customerOutputMapper.toOutput(customer);
  }
}
