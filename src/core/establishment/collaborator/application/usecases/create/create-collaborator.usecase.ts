import {
  CollaboratorOutput,
  CollaboratorOutputMapper,
} from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
  email: string;
  password: string;
  active: boolean;
  roleId: string;
};

export class CreateCollaboratorUseCase implements UseCase<
  Input,
  CollaboratorOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly collaboratorOutputMapper: CollaboratorOutputMapper,
    private readonly findRoleService: FindRoleService,
    private readonly loggedUserService: LoggedUserService,
    private readonly authService: AuthService,
  ) {}

  async execute(input: Input): Promise<CollaboratorOutput> {
    const collaboratorExists = await this.collaboratorRepository.existsByEmail(
      input.email,
    );

    if (collaboratorExists) {
      throw new ConflictError(CollaboratorErrorCode.EMAIL_ALREADY_IN_USE);
    }

    const role = await this.findRoleService.findById(input.roleId);

    if (!role) {
      throw new NotFoundError(EstablishmentErrorCodeApp.ROLE_NOT_FOUND);
    }

    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const collaborator = Collaborator.create({
      name: input.name,
      email: input.email,
      active: input.active,
      establishmentId: loggedUser.establishmentId,
      roleId: role.id,
      createdBy: new Id(loggedUser.id),
    });

    if (collaborator.hasErrors()) {
      throw new EntityValidationError(collaborator.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.collaboratorRepository.create(collaborator);
      await this.authService.createAuthUser({
        emailVerified: !!collaborator.emailVerified,
        enabled: collaborator.active,
        email: input.email,
        password: input.password,
      });
    });

    return this.collaboratorOutputMapper.toOutput(collaborator);
  }
}
