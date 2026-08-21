import { CollaboratorErrorCodeApp } from '@/core/establishment/collaborator/application/error/code/collaborator-error-code-app';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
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
  name: string;
  email: string;
  password: string;
  active: boolean;
  roleId: string;
};

export class UpdateCollaboratorUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly findRoleService: FindRoleService,
    private readonly authService: AuthService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const collaborator = await this.collaboratorRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCodeApp.COLLABORATOR_NOT_FOUND);
    }

    await this.assertMayActOnCollaborator(input.id, loggedUser.roleName);

    const collaboratorPreviousEmail = collaborator.email.value;

    const role = await this.findRoleService.findById(input.roleId);

    if (!role) {
      throw new NotFoundError(EstablishmentErrorCodeApp.ROLE_NOT_FOUND);
    }

    collaborator.update({
      name: input.name,
      email: input.email,
      active: input.active,
      roleId: role.id,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.collaboratorRepository.update(collaborator);
      await this.authService.updateAuthUser({
        emailVerified: !!collaborator.emailVerified,
        enabled: collaborator.active,
        email: input.email,
        previousEmail: collaboratorPreviousEmail,
        password: input.password,
      });
    });
  }

  // Any collaborator holding COLLABORATOR_UPDATE/DELETE could otherwise reach
  // the establishment admin - overwriting their email and password, or
  // removing them outright - and take over the account. Only an admin may act
  // on an admin.
  //
  // Granting the admin role is already impossible by another route:
  // FindRoleService.findById is scoped to the caller's establishment and the
  // admin role is the global row, so it can never be selected as a new role.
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
