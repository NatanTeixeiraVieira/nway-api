import { Logger } from '@nestjs/common';
import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { buildEstablishmentSuspendedEmail } from '@/core/super-admin/establishment/infra/services/mail-templates/establishment-suspended.mail-template';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';
import { SuperAdminEstablishmentErrorCodeApp } from '@/core/super-admin/establishment/application/error/code/super-admin-establishment-error-code-app';

type Input = {
  establishmentId: string;
  durationInDays: number;
  reason: string;
};

type Output = void;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export class SuspendEstablishmentUseCase implements UseCase<Input, Output> {
  private readonly logger = new Logger(SuspendEstablishmentUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentSuspensionRepository: EstablishmentSuspensionRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly cancelOrdersBySuspensionService: CancelOrdersBySuspensionService,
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

    const expiresAt = new Date(
      Date.now() + input.durationInDays * MILLISECONDS_PER_DAY,
    );

    establishment.suspend({ expiresAt });

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    const suspension = EstablishmentSuspension.create({
      establishmentId,
      expiresAt,
      suspensionReason: input.reason,
    });

    await this.uow.do(async () => {
      const updated = await this.establishmentRepository.trySuspend(
        establishmentId,
        establishment.suspendedAt!,
        establishment.suspensionExpiresAt!,
      );

      if (!updated) {
        throw new ConflictError(EstablishmentErrorCode.ALREADY_SUSPENDED);
      }

      await this.establishmentSuspensionRepository.create(suspension);
    });

    await this.notifyEstablishment(establishment.id, {
      establishmentName: establishment.name,
      durationInDays: input.durationInDays,
      expiresAt,
      reason: input.reason,
    });

    try {
      await this.cancelOrdersBySuspensionService.execute(establishmentId);
    } catch (error) {
      this.logger.error(`error canceling active orders`, error);
    }
  }

  private async notifyEstablishment(
    establishmentId: Id,
    props: {
      establishmentName: string;
      durationInDays: number;
      expiresAt: Date;
      reason: string;
    },
  ): Promise<void> {
    try {
      const email =
        await this.findEstablishmentAdminEmailService.find(establishmentId);

      if (!email) return;

      await this.mailService.sendMail({
        to: email,
        subject: 'Sua conta foi suspensa',
        content: buildEstablishmentSuspendedEmail(props),
      });
    } catch (error) {
      this.logger.error(`error sending suspension email`, error);
    }
  }
}
