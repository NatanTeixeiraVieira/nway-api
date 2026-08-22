import { randomBytes } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { buildCollaboratorPasswordResetRequestedEmail } from '@/core/establishment/collaborator/infra/services/mail-templates/collaborator-password-reset-requested.mail-template';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = {
  email: string;
};

export class ForgotPasswordUseCase implements UseCase<Input, void> {
  private readonly logger = new Logger(ForgotPasswordUseCase.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly mailService: MailService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  // Never throws for an unknown email — the response must be identical
  // whether or not the address exists, otherwise the endpoint becomes a
  // user-enumeration oracle.
  async execute({ email }: Input): Promise<void> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) return;

    const token = randomBytes(32).toString('hex');
    collaborator.requestPasswordReset(token);

    await this.uow.do(async () => {
      await this.collaboratorRepository.update(collaborator);
    });

    try {
      const resetUrl = `${this.envConfigService.getOrigin()}/br/establishment/reset-password/${collaborator.id.value}?token=${token}`;

      await this.mailService.sendMail({
        to: email,
        subject: 'Redefinição de senha',
        content: buildCollaboratorPasswordResetRequestedEmail({
          collaboratorName: collaborator.name,
          resetUrl,
        }),
      });
    } catch (error) {
      this.logger.error('error sending password reset email', error);
    }
  }
}
