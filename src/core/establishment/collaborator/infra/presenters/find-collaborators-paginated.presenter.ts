import { FindCollaboratorsPaginated } from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class Role {
  @ApiProperty({ description: 'Collaborator role ID' })
  id: string;

  @ApiProperty({ description: 'Collaborator role name' })
  name: string;
}

class CollaboratorsPresenter {
  @ApiProperty({ description: 'Collaborator ID' })
  id: string;

  @ApiProperty({ description: 'Collaborator name' })
  name: string;

  @ApiProperty({ description: 'Collaborator email' })
  email: string;

  @ApiProperty({ description: 'Collaborator is active' })
  active: boolean;

  @ApiProperty({ description: 'Collaborator role infos' })
  role: Role;

  constructor(output: FindCollaboratorsPaginated['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.email = output.email;
    this.active = output.active;
    this.role = {
      id: output.role.id,
      name: output.role.name,
    };
  }
}

export class FindCollaboratorsPaginatedPresenter extends PaginationPresenter<
  CollaboratorsPresenter,
  FindCollaboratorsPaginated
> {
  constructor(output: FindCollaboratorsPaginated) {
    super(output, CollaboratorsPresenter);
  }
}
