import { Logger } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { SuperAdminEstablishmentErrorCodeApp } from '@/core/super-admin/establishment/application/error/code/super-admin-establishment-error-code-app';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { buildEstablishmentReactivationRequestedEmail } from '@/core/super-admin/establishment/infra/services/mail-templates/establishment-reactivation-requested.mail-template';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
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

// This is "start reactivation", not "reactivate" — per RF031 the account
// stays blocked (reactivation_pending) until the establishment confirms via
// the emailed link and billing succeeds. Re-callable even while already
// pending: regenerates the token, which is how a super-admin restarts the
// process after a link expired unconfirmed.
export class RemoveEstablishmentDeactivationUseCase implements UseCase<
  Input,
  Output
> {
  private readonly logger = new Logger(
    RemoveEstablishmentDeactivationUseCase.name,
  );

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentSuspensionRepository: EstablishmentSuspensionRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly mailService: MailService,
    private readonly envConfigService: EnvConfigService,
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

    const token = randomBytes(32).toString('hex');

    establishment.startReactivationProcess(token);

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    await this.uow.do(async () => {
      const updated = await this.establishmentRepository.tryStartReactivation(
        establishmentId,
        token,
        establishment.reactivationTokenCreatedAt!,
        establishment.reactivationRequestedAt!,
      );

      if (!updated) {
        throw new ConflictError(EstablishmentErrorCode.NOT_DEACTIVATED);
      }

      const openDeactivation =
        await this.establishmentSuspensionRepository.findOpenByEstablishmentId(
          establishmentId,
          'deactivation',
        );

      if (!openDeactivation) {
        throw new NotFoundError(
          SuperAdminEstablishmentErrorCodeApp.DEACTIVATION_NOT_FOUND,
        );
      }

      openDeactivation.reactivateManually(input.reason);
      await this.establishmentSuspensionRepository.update(openDeactivation);
    });

    try {
      const email =
        await this.findEstablishmentAdminEmailService.find(establishmentId);

      if (!email) return;

      const confirmUrl = `${this.envConfigService.getOrigin()}/br/establishment/reactivate/${establishmentId.value}?token=${token}`;

      await this.mailService.sendMail({
        to: email,
        subject: 'Confirme a reativação da sua conta',
        content: buildEstablishmentReactivationRequestedEmail({
          establishmentName: establishment.name,
          confirmUrl,
        }),
      });
    } catch (error) {
      this.logger.error(`error sending email`, error);
    }
  }
}
