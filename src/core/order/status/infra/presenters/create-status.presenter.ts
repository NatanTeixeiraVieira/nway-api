import { StatusOutput } from '@/core/order/status/application/outputs/status.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStatusPresenter {
  @ApiProperty({ description: 'Created status ID' })
  readonly id: string;

  constructor(output: StatusOutput) {
    this.id = output.id.value;
  }
}
