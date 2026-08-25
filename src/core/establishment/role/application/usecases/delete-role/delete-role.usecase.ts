import { RoleErrorCodeApp } from '@/core/establishment/role/application/error/code/role-error-code-app';
import { RoleQuery } from '@/core/establishment/role/application/queries/role.query';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export class DeleteRoleUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly roleRepository: RoleRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly roleQuery: RoleQuery,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const role = await this.roleRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!role) {
      throw new NotFoundError(RoleErrorCodeApp.ROLE_NOT_FOUND);
    }

    const hasCollaborators = await this.roleQuery.hasCollaborators(
      id,
      loggedUser.establishmentId,
    );

    if (hasCollaborators) {
      throw new ConflictError(RoleErrorCodeApp.ROLE_HAS_COLLABORATORS);
    }

    role.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (role.hasErrors()) {
      throw new EntityValidationError(role.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.roleRepository.delete(role);
    });
  }
}
