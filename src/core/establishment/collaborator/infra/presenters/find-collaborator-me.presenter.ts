import { FindCollaboratorMeOutput } from '@/core/establishment/collaborator/application/usecases/find-me/find-collaborator-me.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindCollaboratorMePresenter {
  @ApiProperty({ description: 'Collaborator ID' })
  readonly id: string;

  @ApiProperty({ description: 'Collaborator name' })
  readonly name: string;

  @ApiProperty({ description: 'Collaborator email' })
  readonly email: string;

  @ApiProperty({
    description: 'Name of the establishment the collaborator belongs to',
    type: String,
    nullable: true,
  })
  readonly establishmentName: string | null;

  constructor(output: FindCollaboratorMeOutput) {
    this.id = output.id.value;
    this.name = output.name;
    this.email = output.email.value;
    this.establishmentName = output.establishmentName;
  }
}
