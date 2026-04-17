import { CollaboratorOutput } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCollaboratorPresenter {
  @ApiProperty({ description: 'Created collaborator ID' })
  readonly id: string;

  constructor(output: CollaboratorOutput) {
    this.id = output.id.value;
  }
}
