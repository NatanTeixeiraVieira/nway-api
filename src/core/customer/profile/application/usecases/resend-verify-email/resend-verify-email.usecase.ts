import { randomBytes } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { buildCustomerVerifyEmailEmail } from '@/core/customer/profile/infra/services/mail-templates/customer-verify-email.mail-template';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';

type Input = {
  email: string;
};

export class ResendVerifyEmailUseCase implements UseCase<Input, void> {
  private readonly logger = new Logger(ResendVerifyEmailUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly mailService: MailService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  // Never throws for an unknown or already-verified email — the response
  // must be identical either way, otherwise the endpoint becomes a
  // user-enumeration oracle (mirrors ForgotPasswordUseCase).
  async execute({ email }: Input): Promise<void> {
    const customer = await this.customerRepository.findByEmail(
      new Email(email),
    );

    if (!customer || customer.emailVerified) return;

    const token = randomBytes(32).toString('hex');
    customer.requestEmailVerification(token);

    await this.uow.do(async () => {
      await this.customerRepository.update(customer);
    });

    try {
      const verifyUrl = `${this.envConfigService.getOrigin()}/br/customer/verify-email/${customer.id.value}?token=${token}`;

      await this.mailService.sendMail({
        to: email,
        subject: 'Confirme seu email',
        content: buildCustomerVerifyEmailEmail({
          customerName: customer.name,
          verifyUrl,
        }),
      });
    } catch (error) {
      this.logger.error('error sending verify email', error);
    }
  }
}
