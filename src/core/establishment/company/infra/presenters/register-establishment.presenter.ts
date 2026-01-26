import { EstablishmentOutput } from '@/core/establishment/company/application/outputs/establishment.output';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterEstablishmentPresenter {
  @ApiProperty({ description: 'Created user ID' })
  readonly id: string;

  constructor(output: EstablishmentOutput) {
    this.id = output.id.value;
  }
}
