import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import {
  CnpjService,
  FindInfosByCnpjResponse,
} from '@/shared/application/services/cnpj.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  cnpj: string;
};

export type FindInfosByCnpjOutput = Pick<
  FindInfosByCnpjResponse,
  'corporateReason'
>;

export class FindInfosByCnpjUseCase implements UseCase<
  Input,
  FindInfosByCnpjOutput
> {
  constructor(private readonly cnpjService: CnpjService) {}

  async execute(input: Input): Promise<FindInfosByCnpjOutput> {
    const cnpjInfos = await this.cnpjService.findInfosByCnpj(input.cnpj);

    if (!cnpjInfos) {
      throw new NotFoundError(ReferenceErrorCodeApp.CNPJ_NOT_FOUND);
    }

    return {
      corporateReason: cnpjInfos.corporateReason,
    };
  }
}
