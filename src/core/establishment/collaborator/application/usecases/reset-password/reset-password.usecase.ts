import { resetPasswordTokenExpiresTimeInMs } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorErrorCodeApp } from '@/core/establishment/collaborator/application/error/code/collaborator-error-code-app';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  token: string;
  password: string;
};

export class ResetPasswordUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly authService: AuthService,
  ) {}

  async execute(input: Input): Promise<void> {
    const id = Id.ensure(input.id);
    const collaborator = await this.collaboratorRepository.findByIdUnscoped(id);

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCodeApp.COLLABORATOR_NOT_FOUND);
    }

    collaborator.confirmPasswordReset(input.token);

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    const cutoff = new Date(Date.now() - resetPasswordTokenExpiresTimeInMs);

    await this.uow.do(async () => {
      const consumed =
        await this.collaboratorRepository.tryConsumePasswordResetToken(
          id,
          input.token,
          cutoff,
        );

      if (!consumed) {
        throw new ConflictError(
          CollaboratorErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
        );
      }

      await this.collaboratorRepository.update(collaborator);
      await this.authService.resetPassword(
        collaborator.email.value,
        input.password,
      );
    });
  }
}
