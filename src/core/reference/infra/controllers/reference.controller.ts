import { FindInfosByPostalCodeUseCase } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { ReferenceFindInfosByPostalCodeDocResponse } from '@/core/reference/infra/decorators/reference-find-infos-by-zipcode-doc-response.decorator';
import { FindInfosByPostalCodePresenter } from '@/core/reference/infra/presenters/find-infos-by-postal-code.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Get, Param } from '@nestjs/common';

@Controller('reference')
export class ReferenceController {
  constructor(
    private readonly findInfosByPostalCodeUseCase: FindInfosByPostalCodeUseCase,
  ) {}

  @ReferenceFindInfosByPostalCodeDocResponse()
  @Get('/postalcode/:postalCode')
  async findInfosByPostalCode(
    @Param('postalCode') postalCode: string,
  ): Promise<FindInfosByPostalCodePresenter> {
    const output = await this.findInfosByPostalCodeUseCase.execute({
      postalCode,
    });
    return new FindInfosByPostalCodePresenter(output);
  }
}
