import { Logger } from '@nestjs/common';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { buildEstablishmentSuspensionAutoExpiredEmail } from '@/core/super-admin/establishment/infra/services/mail-templates/establishment-suspension-auto-expired.mail-template';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = void;
type Output = void;

export class AutoExpireEstablishmentSuspensionsUseCase implements UseCase<
  Input,
  Output
> {
  private readonly logger = new Logger(
    AutoExpireEstablishmentSuspensionsUseCase.name,
  );

  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentSuspensionRepository: EstablishmentSuspensionRepository,
    private readonly findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
    private readonly mailService: MailService,
  ) {}

  async execute(): Promise<Output> {
    const expired: { establishmentId: Id; establishmentName: string }[] = [];

    await this.uow.do(async () => {
      const claimed =
        await this.establishmentRepository.tryExpireDueSuspensions();

      for (const { establishmentId } of claimed) {
        const suspension =
          await this.establishmentSuspensionRepository.findOpenByEstablishmentId(
            establishmentId,
            'suspension',
          );

        if (!suspension) continue;

        suspension.reactivateAutomatically();
        await this.establishmentSuspensionRepository.update(suspension);

        const establishment =
          await this.establishmentRepository.findById(establishmentId);

        if (establishment) {
          expired.push({
            establishmentId,
            establishmentName: establishment.name,
          });
        }
      }
    });

    for (const { establishmentId, establishmentName } of expired) {
      try {
        const email =
          await this.findEstablishmentAdminEmailService.find(establishmentId);

        if (!email) continue;

        await this.mailService.sendMail({
          to: email,
          subject: 'Sua conta foi reativada',
          content: buildEstablishmentSuspensionAutoExpiredEmail({
            establishmentName,
          }),
        });
      } catch (error) {
        this.logger.error(`error sending email`, establishmentId.value, error);
      }
    }
  }
}
