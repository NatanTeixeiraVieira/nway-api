import { Logger } from '@nestjs/common';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { SuperAdminEstablishmentErrorCodeApp } from '@/core/super-admin/establishment/application/error/code/super-admin-establishment-error-code-app';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { buildEstablishmentSuspensionRemovedEmail } from '@/core/super-admin/establishment/infra/services/mail-templates/establishment-suspension-removed.mail-template';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
  reason: string;
};

type Output = void;

export class RemoveEstablishmentSuspensionUseCase implements UseCase<
  Input,
  Output
> {
  private readonly logger = new Logger(
    RemoveEstablishmentSuspensionUseCase.name,
  );

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentSuspensionRepository: EstablishmentSuspensionRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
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

    establishment.removeSuspension();

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    await this.uow.do(async () => {
      const updated =
        await this.establishmentRepository.tryRemoveSuspension(establishmentId);

      if (!updated) {
        throw new ConflictError(EstablishmentErrorCode.NOT_SUSPENDED);
      }

      const suspension =
        await this.establishmentSuspensionRepository.findOpenByEstablishmentId(
          establishmentId,
          'suspension',
        );

      if (!suspension) {
        throw new NotFoundError(
          SuperAdminEstablishmentErrorCodeApp.SUSPENSION_NOT_FOUND,
        );
      }

      suspension.reactivateManually(input.reason);

      await this.establishmentSuspensionRepository.update(suspension);
    });

    try {
      const email =
        await this.findEstablishmentAdminEmailService.find(establishmentId);

      if (!email) return;

      await this.mailService.sendMail({
        to: email,
        subject: 'Sua conta foi reativada',
        content: buildEstablishmentSuspensionRemovedEmail({
          establishmentName: establishment.name,
          reactivationReason: input.reason,
        }),
      });
    } catch (error) {
      this.logger.error(`error sending email`, error);
    }
  }
}
