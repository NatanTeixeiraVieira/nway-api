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
}
