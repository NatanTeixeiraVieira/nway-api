import { FindRolesPaginated } from '@/core/establishment/role/application/queries/role.query';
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

  constructor(output: FindRolesPaginated['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.collaboratorsCount = output.collaboratorsCount;
    this.functionalities = output.functionalities.map(({ id, name }) => ({
      id,
      name,
    }));
  }
}

export class FindRolesPaginatedPresenter extends PaginationPresenter<
  RolesPresenter,
  FindRolesPaginated
> {
  constructor(output: FindRolesPaginated) {
    super(output, RolesPresenter);
  }
}
