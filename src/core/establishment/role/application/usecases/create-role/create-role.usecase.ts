import { FunctionalityQuery } from '@/core/establishment/functionality/application/queries/functionality.query';
import { RoleErrorCodeApp } from '@/core/establishment/role/application/error/code/role-error-code-app';
import {
  RoleOutput,
  RoleOutputMapper,
} from '@/core/establishment/role/application/outputs/role.output';
import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
  description: string;
  functionalities: string[];
};

export class CreateRoleUseCase implements UseCase<Input, RoleOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly roleRepository: RoleRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly roleOutputMapper: RoleOutputMapper,
    private readonly functionalityQuery: FunctionalityQuery,
  ) {}

  async execute(input: Input): Promise<RoleOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const roleExists = await this.roleRepository.existsByNameAndEstablishmentId(
      input.name,
      loggedUser.establishmentId,
    );

    if (roleExists) {
      throw new ConflictError(RoleErrorCodeApp.ROLE_ALREADY_EXISTS);
    }

    await this.assertFunctionalitiesExist(input.functionalities);

    const role = Role.create({
      name: input.name,
      establishmentId: loggedUser.establishmentId,
      description: input.description,
      createdBy: Id.ensure(loggedUser.id),
      functionalities: input.functionalities.map((functionality) =>
        Id.ensure(functionality),
      ),
    });

    if (role.hasErrors()) {
      throw new EntityValidationError(role.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.roleRepository.create(role);
    });

    return this.roleOutputMapper.toOutput(role);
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
