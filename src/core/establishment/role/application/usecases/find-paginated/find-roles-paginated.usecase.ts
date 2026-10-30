import {
  EditLockEditor,
  EditLockQuery,
} from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  FindRolesPaginated,
  RoleQuery,
} from '@/core/establishment/role/application/queries/role.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  pagination: PaginationParams;
};

export type FindRolesPaginatedOutput = Omit<FindRolesPaginated, 'items'> & {
  items: (FindRolesPaginated['items'][number] & {
    editingBy: EditLockEditor | null;
  })[];
};

export class FindRolesPaginatedUseCase implements UseCase<
  Input,
  FindRolesPaginatedOutput
> {
  constructor(
    private readonly roleQuery: RoleQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly editLockQuery: EditLockQuery,
  ) {}

  async execute({ pagination }: Input): Promise<FindRolesPaginatedOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const roles = await this.roleQuery.findAllRolesByEstablishmentId(
      loggedUser.establishmentId,
      pagination,
    );

    const editors = await this.editLockQuery.findActiveEditors(
      loggedUser.establishmentId,
      EditLockResourceTypes.ROLE,
      roles.items.map(({ id }) => id),
      loggedUser.id,
    );

    return {
      ...roles,
      items: roles.items.map((role) => ({
        ...role,
        editingBy: editors.get(role.id) ?? null,
      })),
    };
  }
}
