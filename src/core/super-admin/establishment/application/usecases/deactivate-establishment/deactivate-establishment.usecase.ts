import {
  CancelOrdersBySuspensionService,
  DEACTIVATION_CANCELATION_REASON,
} from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { SuperAdminEstablishmentErrorCodeApp } from '@/core/super-admin/establishment/application/error/code/super-admin-establishment-error-code-app';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { buildEstablishmentDeactivatedEmail } from '@/core/super-admin/establishment/infra/services/mail-templates/establishment-deactivated.mail-template';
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
  reason: string;
};

type Output = void;

const SUSPENSION_SUPERSEDED_BY_DEACTIVATION_REASON =
  'Suspensão encerrada automaticamente: estabelecimento foi desativado.';

export class DeactivateEstablishmentUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentSuspensionRepository: EstablishmentSuspensionRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly cancelOrdersBySuspensionService: CancelOrdersBySuspensionService,
    private readonly paymentService: PaymentService,
    private readonly mailService: MailService,
  ) {}

  async execute(input: Input): Promise<Output> {
    const establishmentId = Id.ensure(input.establishmentId);
    const establishment =
      await this.establishmentRepository.findById(establishmentId);

    if (!establishment) {
      throw new NotFoundError(
        SuperAdminEstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    establishment.deactivatePermanently();

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    const wasSuspended = establishment.isCurrentlySuspended();
    const subscriptionId = establishment.subscriptionId;

    const deactivation = EstablishmentSuspension.createDeactivation({
      establishmentId,
      reason: input.reason,
    });

    await this.uow.do(async () => {
      const updated = await this.establishmentRepository.tryDeactivate(
        establishmentId,
        establishment.deactivatedAt!,
      );

      if (!updated) {
        throw new ConflictError(EstablishmentErrorCode.ALREADY_DEACTIVATED);
      }

      // A deactivated establishment must never be picked up later by the
      // RF030 auto-expiration cron (it only scans establishments.suspended_at
      // / suspension_expires_at) — clear those fields here as part of the
      // same atomic step that sets deactivatedAt.
      await this.establishmentRepository.tryRemoveSuspension(establishmentId);

      await this.establishmentSuspensionRepository.create(deactivation);

      if (wasSuspended) {
        const openSuspension =
          await this.establishmentSuspensionRepository.findOpenByEstablishmentId(
            establishmentId,
            'suspension',
          );

        if (openSuspension) {
          openSuspension.reactivateManually(
            SUSPENSION_SUPERSEDED_BY_DEACTIVATION_REASON,
          );
          await this.establishmentSuspensionRepository.update(openSuspension);
        }
      }
    });

    await this.notifyEstablishment(establishment.id, {
      establishmentName: establishment.name,
      reason: input.reason,
    });

    try {
      await this.cancelOrdersBySuspensionService.execute(
        establishmentId,
        DEACTIVATION_CANCELATION_REASON,
      );
    } catch (error) {
      console.log(
        '🚀 ~ DeactivateEstablishmentUseCase ~ error canceling active orders:',
        error,
      );
    }

    if (subscriptionId) {
      try {
        await this.paymentService.cancelSubscription({
          subscriptionId,
          immediately: true,
        });
      } catch (error) {
        console.log(
          '🚀 ~ DeactivateEstablishmentUseCase ~ error canceling Stripe subscription:',
          error,
        );
      }
    }
  }

  private async notifyEstablishment(
    establishmentId: Id,
    props: { establishmentName: string; reason: string },
  ): Promise<void> {
    try {
      const email =
        await this.findEstablishmentAdminEmailService.find(establishmentId);

      if (!email) return;

      await this.mailService.sendMail({
        to: email,
        subject: 'Sua conta foi desativada',
        content: buildEstablishmentDeactivatedEmail(props),
      });
    } catch (error) {
      console.log(
        '🚀 ~ DeactivateEstablishmentUseCase ~ error sending deactivation email:',
        error,
      );
    }
  }
}
