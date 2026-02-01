import { FindInfosByCnpjOutput } from '@/core/reference/application/usecases/find-infos-by-cnpj/find-infos-by-cnpj.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindInfosByCnpjPresenter {
  @ApiProperty({ description: 'Social reason of CNPJ' })
  readonly legalName: string;

  constructor(output: FindInfosByCnpjOutput) {
    this.legalName = output.legalName;
  }
}
