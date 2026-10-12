import { CollaboratorOutput } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { ApiProperty } from '@nestjs/swagger';

export class FindCollaboratorMePresenter {
  @ApiProperty({ description: 'Collaborator ID' })
  readonly id: string;

  @ApiProperty({ description: 'Collaborator name' })
  readonly name: string;

  @ApiProperty({ description: 'Collaborator email' })
  readonly email: string;

  constructor(output: CollaboratorOutput) {
    this.id = output.id.value;
    this.name = output.name;
    this.email = output.email.value;
  }
}
