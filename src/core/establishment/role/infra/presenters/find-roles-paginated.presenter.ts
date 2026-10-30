import { EditLockEditorPresenter } from '@/core/establishment/edit-lock/infra/presenters/edit-lock.presenter';
import { FindRolesPaginatedOutput } from '@/core/establishment/role/application/usecases/find-paginated/find-roles-paginated.usecase';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class FunctionalityPresenter {
  @ApiProperty({ description: 'Role functionality ID' })
  id: string;

  @ApiProperty({ description: 'Role functionality name' })
  name: string;
}

class RolesPresenter {
  @ApiProperty({ description: 'Role ID' })
  id: string;

  @ApiProperty({ description: 'Role name' })
  name: string;

  @ApiProperty({ description: 'Role description in the list' })
  description: string;

  @ApiProperty({
    description: 'Number of collaborators currently holding this role',
  })
  collaboratorsCount: number;

  @ApiProperty({ description: 'Functionalities infos' })
  functionalities: FunctionalityPresenter[];

  @ApiProperty({
    description: 'Collaborator currently editing the role, if any',
    type: EditLockEditorPresenter,
    nullable: true,
  })
  editingBy: EditLockEditorPresenter | null;

  constructor(output: FindRolesPaginatedOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.collaboratorsCount = output.collaboratorsCount;
    this.functionalities = output.functionalities.map(({ id, name }) => ({
      id,
      name,
    }));
    this.editingBy = output.editingBy
      ? new EditLockEditorPresenter(output.editingBy)
      : null;
  }
}

export class FindRolesPaginatedPresenter extends PaginationPresenter<
  RolesPresenter,
  FindRolesPaginatedOutput
> {
  constructor(output: FindRolesPaginatedOutput) {
    super(output, RolesPresenter);
  }
}
