import {
  CollaboratorOutput,
  CollaboratorOutputMapper,
} from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = {
  email: string;
  checkEmailCode: string;
};

export class CheckEmailUseCase implements UseCase<Input, CollaboratorOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly collaboratorOutputMapper: CollaboratorOutputMapper,
    private readonly authService: AuthService,
  ) {}

  async execute(input: Input): Promise<CollaboratorOutput> {
    const collaborator = await this.collaboratorRepository.findByEmail(
      input.email,
    );

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND);
    }

    collaborator.checkEmail(input.checkEmailCode);

    if (collaborator.hasErrors()) {
      // Persist before throwing: the attempt counter is the whole point of
      // the rejection, and rolling it back with the request would leave the
      // code guessable indefinitely.
      await this.uow.do(async () => {
        await this.collaboratorRepository.update(collaborator);
      });

      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.collaboratorRepository.update(collaborator);
      await this.authService.checkEmail(input.email);
    });

    return this.collaboratorOutputMapper.toOutput(collaborator);
  }
}
