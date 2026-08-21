import { Logger } from '@nestjs/common';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { buildEstablishmentReactivationCompletedEmail } from '@/core/establishment/company/infra/services/mail-templates/establishment-reactivation-completed.mail-template';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Params = {
  establishmentId: string;
  subscriptionId: string;
  nextDueDate: Date;
};

// Completes the RF031 reactivation flow (deactivatedAt/reactivationRequestedAt
// cleared, establishment usable again). Called from two places: directly by
// ConfirmEstablishmentReactivationUseCase when the automatic charge succeeds
// on link click, and from the billing webhook when a payment-update Checkout
// Session (the manual-fix path) completes successfully.
export class CompleteEstablishmentReactivationService {
  private readonly logger = new Logger(
    CompleteEstablishmentReactivationService.name,
  );

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly mailService: MailService,
  ) {}

  async complete(params: Params): Promise<void> {
    const establishmentId = Id.ensure(params.establishmentId);
    const establishment =
      await this.establishmentRepository.findById(establishmentId);

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    establishment.completeReactivation({
      subscriptionId: params.subscriptionId,
      nextDueDate: params.nextDueDate,
    });

    await this.uow.do(async () => {
      const updated =
        await this.establishmentRepository.tryCompleteReactivation(
          establishmentId,
          params.subscriptionId,
          params.nextDueDate,
        );

      if (!updated) return;

      await this.establishmentRepository.update(establishment);
    });

    try {
      const email =
        await this.findEstablishmentAdminEmailService.find(establishmentId);

      if (!email) return;

      await this.mailService.sendMail({
        to: email,
        subject: 'Sua conta está ativa novamente',
        content: buildEstablishmentReactivationCompletedEmail({
          establishmentName: establishment.name,
        }),
      });
    } catch (error) {
      this.logger.error(`error sending email`, error);
    }
  }
}
