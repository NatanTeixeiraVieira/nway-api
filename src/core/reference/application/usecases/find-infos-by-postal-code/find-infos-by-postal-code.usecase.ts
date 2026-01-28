import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import {
  PostalCodeService,
  PostalCodeServiceResponse,
} from '@/shared/application/services/postal-code.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  postalCode: string;
};

export type FindInfosByPostalCodeOutput = PostalCodeServiceResponse;

export class FindInfosByPostalCodeUseCase implements UseCase<
  Input,
  FindInfosByPostalCodeOutput
> {
  constructor(private readonly postalCodeService: PostalCodeService) {}

  async execute(input: Input): Promise<FindInfosByPostalCodeOutput> {
    const postalCodeInfos = await this.postalCodeService.findInfosByPostalCode(
      input.postalCode,
    );

    if (!postalCodeInfos) {
      throw new NotFoundError(ReferenceErrorCodeApp.POSTAL_CODE_NOT_FOUND);
    }

    return postalCodeInfos;
  }
}
