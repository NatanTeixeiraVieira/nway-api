import { OpeningHourOutput } from '@/core/establishment/company/application/outputs/opening-hour.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOpeningHourPresenter {
  @ApiProperty({ description: 'Created opening hour ID' })
  readonly id: string;

  constructor(output: OpeningHourOutput) {
    this.id = output.id.value;
  }
}
