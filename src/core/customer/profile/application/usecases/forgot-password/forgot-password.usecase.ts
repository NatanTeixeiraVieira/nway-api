import { randomBytes } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { buildCustomerPasswordResetRequestedEmail } from '@/core/customer/profile/infra/services/mail-templates/customer-password-reset-requested.mail-template';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';

type Input = {
  email: string;
};

export class ForgotPasswordUseCase implements UseCase<Input, void> {
  private readonly logger = new Logger(ForgotPasswordUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly mailService: MailService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  // Never throws for an unknown email — the response must be identical
  // whether or not the address exists, otherwise the endpoint becomes a
  // user-enumeration oracle.
  async execute({ email }: Input): Promise<void> {
    const customer = await this.customerRepository.findByEmail(
      new Email(email),
    );

    if (!customer) return;

    const token = randomBytes(32).toString('hex');
    customer.requestPasswordReset(token);

    await this.uow.do(async () => {
      await this.customerRepository.update(customer);
    });

    try {
      const resetUrl = `${this.envConfigService.getOrigin()}/br/customer/reset-password/${customer.id.value}?token=${token}`;

      await this.mailService.sendMail({
        to: email,
        subject: 'Redefinição de senha',
        content: buildCustomerPasswordResetRequestedEmail({
          customerName: customer.name,
          resetUrl,
        }),
      });
    } catch (error) {
      this.logger.error('error sending password reset email', error);
    }
  }
}
