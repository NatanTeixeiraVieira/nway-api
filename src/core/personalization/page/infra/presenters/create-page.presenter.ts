import { PageOutput } from '@/core/personalization/page/application/outputs/page.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePagePresenter {
  @ApiProperty({ description: 'Created page ID' })
  readonly id: string;

  constructor(output: PageOutput) {
    this.id = output.id.value;
  }
}
