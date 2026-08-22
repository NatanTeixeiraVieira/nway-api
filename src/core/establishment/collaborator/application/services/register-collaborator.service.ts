import { Logger } from '@nestjs/common';
import { buildCollaboratorActivateAccountEmail } from '@/core/establishment/collaborator/infra/services/mail-templates/collaborator-activate-account.mail-template';
import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { MailService } from '@/shared/application/services/mail.service';
import { Id } from '@/shared/domain/vos/id.vo';

type RegisterCollaboratorProps = {
  establishmentId: Id;
  name: string;
  email: string;
  password: string;
};

export class RegisterCollaboratorService {
  private readonly logger = new Logger(RegisterCollaboratorService.name);

  constructor(
    private readonly findRoleService: FindRoleService,
    private readonly authService: AuthService,
    private readonly mailService: MailService,
    private readonly collaboratorRepository: CollaboratorRepository,
  ) {}

  async register(props: RegisterCollaboratorProps): Promise<Id> {
    const collaboratorFound = await this.collaboratorRepository.findByEmail(
      props.email,
    );

    if (collaboratorFound) {
      throw new ConflictError(CollaboratorErrorCode.EMAIL_ALREADY_IN_USE);
    }

    const adminRole = await this.findRoleService.findAdminRole();
    const verifyEmailCode =
      await this.authService.generateEmailVerificationCode();

    const collaborator = Collaborator.createCollaboratorAdmin({
      ...props,
      verifyEmailCode: verifyEmailCode,
      roleId: adminRole.id,
    });

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.collaboratorRepository.create(collaborator);
    await this.authService.createAuthUser({
      emailVerified: !!collaborator.emailVerified,
      enabled: collaborator.active,
      email: props.email,
      password: props.password,
    });

    try {
      await this.sendActivateAccountEmailCode(props.email, verifyEmailCode);
      // const { accessToken, refreshToken } = await this.authService.login({
      //   login: props.email,
      //   password: props.password,
      // });

      // this.authTokenService.setTokensInCookies(accessToken, refreshToken);
    } catch (error) {
      this.logger.error(`register ~ error`, error);
      // TODO Log error but do not block the flow
    }

    return collaborator.id;
  }

  private async sendActivateAccountEmailCode(email: string, code: string) {
    await this.mailService.sendMail({
      to: email,
      subject: 'Ative o cadastro do estabelecimento no Nextway',
      content: buildCollaboratorActivateAccountEmail({ code }),
    });
  }
}
