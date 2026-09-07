import { Logger } from '@nestjs/common';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { CompleteEstablishmentReactivationService } from '@/core/establishment/company/application/services/complete-establishment-reactivation.service';
import { reactivationTokenExpiresTimeInMs } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { buildEstablishmentReactivationPaymentFailedEmail } from '@/core/establishment/company/infra/services/mail-templates/establishment-reactivation-payment-failed.mail-template';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
  token: string;
};

type Output =
  | { status: 'active' }
  | { status: 'payment_required'; paymentUpdateUrl: string };

export class ConfirmEstablishmentReactivationUseCase implements UseCase<
  Input,
  Output
> {
  private readonly logger = new Logger(
    ConfirmEstablishmentReactivationUseCase.name,
  );

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly completeEstablishmentReactivationService: CompleteEstablishmentReactivationService,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly paymentService: PaymentService,
    private readonly mailService: MailService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  async execute(input: Input): Promise<Output> {
    const establishmentId = Id.ensure(input.establishmentId);
    const establishment =
      await this.establishmentRepository.findById(establishmentId);

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    establishment.confirmReactivation(input.token);

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    const cutoff = new Date(Date.now() - reactivationTokenExpiresTimeInMs);

    await this.uow.do(async () => {
      const consumed =
        await this.establishmentRepository.tryConsumeReactivationToken(
          establishmentId,
          input.token,
          cutoff,
        );

      if (!consumed) {
        throw new ConflictError(
          EstablishmentErrorCode.REACTIVATION_TOKEN_INVALID_OR_EXPIRED,
        );
      }

      await this.establishmentRepository.update(establishment);
    });

    let customerId = establishment.stripeCustomerId;

    if (!customerId && establishment.subscriptionId) {
      customerId = await this.paymentService.findCustomerIdFromSubscription(
        establishment.subscriptionId,
      );
    }

    if (!customerId) {
      throw new BadRequestError(
        EstablishmentErrorCodeApp.SUBSCRIPTION_NOT_FOUND,
      );
    }

    const planId = this.envConfigService.getPlanId();
    const result = await this.paymentService.createSubscriptionForCustomer({
      customerId,
      planId,
    });

    if ('requiresAction' in result) {
      return await this.handlePaymentRequired(
        establishment,
        customerId,
        planId,
      );
    }

    await this.completeEstablishmentReactivationService.complete({
      establishmentId: establishment.id.value,
      subscriptionId: result.subscriptionId,
      nextDueDate: result.nextDueDate,
    });

    return { status: 'active' };
  }

  private async handlePaymentRequired(
    establishment: { id: Id; name: string },
    customerId: string,
    planId: string,
  ): Promise<Output> {
    const origin = this.envConfigService.getOrigin();

    const session =
      await this.paymentService.createPaymentUpdateCheckoutSession({
        customerId,
        planId,
        successUrl: `${origin}/br/establishment/reactivate/payment-updated`,
        cancelUrl: `${origin}/br/establishment/reactivate/payment-failed`,
        metadata: { id: establishment.id.value, purpose: 'reactivation' },
      });

    if (!session.url) {
      throw new BadRequestError(
        EstablishmentErrorCodeApp.SUBSCRIPTION_NOT_FOUND,
      );
    }

    try {
      const email = await this.findEstablishmentAdminEmailService.find(
        establishment.id,
      );

      if (email) {
        await this.mailService.sendMail({
          to: email,
          subject: 'Não conseguimos processar a cobrança',
          content: buildEstablishmentReactivationPaymentFailedEmail({
            establishmentName: establishment.name,
            updateUrl: session.url,
          }),
        });
      }
    } catch (error) {
      this.logger.error(`error sending email`, error);
    }

    return { status: 'payment_required', paymentUpdateUrl: session.url };
  }
}
