import { randomBytes } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import {
  CustomerOutput,
  CustomerOutputMapper,
} from '@/core/customer/profile/application/outputs/customer.output';
import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { buildCustomerVerifyEmailEmail } from '@/core/customer/profile/infra/services/mail-templates/customer-verify-email.mail-template';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';

type Input = {
  name: string;
  email: string;
  password: string;
};

export class RegisterCustomerUseCase implements UseCase<Input, CustomerOutput> {
  private readonly logger = new Logger(RegisterCustomerUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly customerOutputMapper: CustomerOutputMapper,
    private readonly authService: AuthService,
    private readonly envConfigService: EnvConfigService,
    private readonly mailService: MailService,
  ) {}

  async execute(input: Input): Promise<CustomerOutput> {
    const existingCustomer = await this.customerRepository.findByEmail(
      Email.ensure(input.email),
    );

    if (existingCustomer?.emailVerified) {
      throw new ConflictError(CustomerErrorCodeApp.EMAIL_ALREADY_IN_USE);
    }

    if (existingCustomer) {
      return this.reregisterUnverifiedCustomer(existingCustomer, input);
    }

    const customer = Customer.register({
      name: input.name,
      email: input.email,
    });

    const token = randomBytes(32).toString('hex');
    customer.requestEmailVerification(token);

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
        await this.sendVerifyEmail(customer, token, input.email);
      } catch (error) {
        await this.authService.deleteAuthUser(input.email);
        throw error;
      }
    });

    return this.customerOutputMapper.toOutput(customer);
  }

  // Reached when the customer resubmits the registration form for an
  // account that was created but never confirmed (e.g. the link expired) —
  // treated as a retry rather than EMAIL_ALREADY_IN_USE, since the account
  // isn't usable yet either way.
  private async reregisterUnverifiedCustomer(
    customer: Customer,
    input: Input,
  ): Promise<CustomerOutput> {
    customer.update({
      name: input.name,
      email: input.email,
      phoneNumber: customer.phoneNumber?.value ?? null,
    });

    const token = randomBytes(32).toString('hex');
    customer.requestEmailVerification(token);

    if (customer.hasErrors()) {
      throw new EntityValidationError(customer.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.customerRepository.update(customer);
      await this.authService.resetPassword(input.email, input.password);
    });

    try {
      await this.sendVerifyEmail(customer, token, input.email);
    } catch (error) {
      this.logger.error('error sending verify email', error);
    }

    return this.customerOutputMapper.toOutput(customer);
  }

  private async sendVerifyEmail(
    customer: Customer,
    token: string,
    email: string,
  ): Promise<void> {
    const verifyUrl = `${this.envConfigService.getOrigin()}/br/customer/verify-email/${customer.id.value}?token=${token}`;

    await this.mailService.sendMail({
      to: email,
      subject: 'Confirme seu email',
      content: buildCustomerVerifyEmailEmail({
        customerName: customer.name,
        verifyUrl,
      }),
    });
  }
}
