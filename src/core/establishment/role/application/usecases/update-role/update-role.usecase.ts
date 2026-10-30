import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { FunctionalityQuery } from '@/core/establishment/functionality/application/queries/functionality.query';
import { RoleErrorCodeApp } from '@/core/establishment/role/application/error/code/role-error-code-app';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  name: string;
  description: string;
  functionalities: string[];
  editSessionId?: string;
};

export class UpdateRoleUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly roleRepository: RoleRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly functionalityQuery: FunctionalityQuery,
    private readonly assertEditLockService: AssertEditLockService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    await this.assertEditLockService.assertHeld({
      resourceType: EditLockResourceTypes.ROLE,
      resourceId: input.id,
      sessionId: input.editSessionId,
    });

    const role = await this.roleRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!role) {
      throw new NotFoundError(RoleErrorCodeApp.ROLE_NOT_FOUND);
    }

    await this.assertFunctionalitiesExist(input.functionalities);

    role.update({
      name: input.name,
      description: input.description,
      updatedBy: Id.ensure(loggedUser.id),
      functionalities: input.functionalities.map((functionality) =>
        Id.ensure(functionality),
      ),
    });

    if (role.hasErrors()) {
      throw new EntityValidationError(role.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.roleRepository.update(role);
    });
  }

  // Unknown functionality ids would otherwise reach Postgres as a foreign-key
  // violation and surface as a 500; the caller deserves a 404 naming the
  // problem. Deduplicated first so a repeated id does not fail the count.
  private async assertFunctionalitiesExist(ids: string[]): Promise<void> {
    const uniqueIds = [...new Set(ids)];
    const existing = await this.functionalityQuery.countExistingIds(uniqueIds);

    if (existing !== uniqueIds.length) {
      throw new NotFoundError(RoleErrorCodeApp.FUNCTIONALITY_NOT_FOUND);
    }
  }
}
