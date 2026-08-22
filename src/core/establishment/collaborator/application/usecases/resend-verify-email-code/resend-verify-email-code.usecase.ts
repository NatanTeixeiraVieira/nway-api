import { Logger } from '@nestjs/common';
import { buildCollaboratorActivateAccountEmail } from '@/core/establishment/collaborator/infra/services/mail-templates/collaborator-activate-account.mail-template';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = {
  email: string;
};

export class ResendVerifyEmailCodeUseCase implements UseCase<Input, void> {
  private readonly logger = new Logger(ResendVerifyEmailCodeUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly authService: AuthService,
    private readonly mailService: MailService,
  ) {}

  async execute({ email }: Input): Promise<void> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND);
    }

    const newCode = await this.authService.generateEmailVerificationCode();
    collaborator.resendVerifyEmailCode(newCode);

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.collaboratorRepository.update(collaborator);
    });

    try {
      await this.mailService.sendMail({
        to: email,
        subject: 'Ative o cadastro do estabelecimento no Nextway',
        content: buildCollaboratorActivateAccountEmail({ code: newCode }),
      });
    } catch (error) {
      this.logger.error('resendVerifyEmailCode ~ error sending mail', error);
    }
  }
}
