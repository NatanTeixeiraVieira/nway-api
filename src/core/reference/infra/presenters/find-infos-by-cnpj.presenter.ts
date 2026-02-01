import { FindInfosByCnpjOutput } from '@/core/reference/application/usecases/find-infos-by-cnpj/find-infos-by-cnpj.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindInfosByCnpjPresenter {
  @ApiProperty({ description: 'Social reason of CNPJ' })
  readonly corporateReason: string;

  constructor(output: FindInfosByCnpjOutput) {
    this.corporateReason = output.corporateReason;
  }
}
