import { CollaboratorErrorCodeApp } from '@/core/establishment/collaborator/application/error/code/collaborator-error-code-app';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export class DeleteCollaboratorUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly authService: AuthService,
    private readonly findRoleService: FindRoleService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const collaborator = await this.collaboratorRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCodeApp.COLLABORATOR_NOT_FOUND);
    }

    await this.assertMayActOnCollaborator(input.id, loggedUser.roleName);

    collaborator.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.collaboratorRepository.delete(collaborator);
      await this.authService.deactivateAuthUser(collaborator.email.value);
    });
  }

  // Same rule as UpdateCollaboratorUseCase: only an admin may act on an
  // admin, otherwise COLLABORATOR_DELETE is enough to remove the
  // establishment's own administrator.
  private async assertMayActOnCollaborator(
    collaboratorId: string,
    callerRoleName: string,
  ): Promise<void> {
    if (callerRoleName === RoleAdminName) return;

    const targetRole =
      await this.findRoleService.findCollaboratorRole(collaboratorId);

    if (targetRole.name === RoleAdminName) {
      throw new ForbiddenError(ErrorCodeApp.FORBIDDEN);
    }
  }
}
