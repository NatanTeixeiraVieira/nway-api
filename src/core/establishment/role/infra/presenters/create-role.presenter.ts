import { RoleOutput } from '@/core/establishment/role/application/outputs/role.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRolePresenter {
  @ApiProperty({ description: 'Created role ID' })
  readonly id: string;

  constructor(output: RoleOutput) {
    this.id = output.id.value;
  }
}
