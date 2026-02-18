import { FindCitiesByStateUseCase } from '@/core/reference/application/usecases/find-cities-by-state/find-cities-by-state.usecase';
import { FindInfosByCnpjUseCase } from '@/core/reference/application/usecases/find-infos-by-cnpj/find-infos-by-cnpj.usecase';
import { FindInfosByPostalCodeUseCase } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { FindAllStatesUseCase } from '@/core/reference/application/usecases/find-states/find-all-states.usecase';
import { ReferenceFindAllCitiesByStateDocResponse } from '@/core/reference/infra/decorators/reference-find-all-cities-by-state-doc-response.decorator';
import { ReferenceFindAllStatesDocResponse } from '@/core/reference/infra/decorators/reference-find-all-states-doc-response.decorator';
import { ReferenceFindInfosByCnpjDocResponse } from '@/core/reference/infra/decorators/reference-find-infos-by-cnpj-doc-response.decorator';
import { ReferenceFindInfosByPostalCodeDocResponse } from '@/core/reference/infra/decorators/reference-find-infos-by-zipcode-doc-response.decorator';
import { FindAllStatesPresenter } from '@/core/reference/infra/presenters/find-all-states.presenter';
import { FindAllCitiesByStatePresenter } from '@/core/reference/infra/presenters/find-cities-by-state.presenter';
import { FindInfosByCnpjPresenter } from '@/core/reference/infra/presenters/find-infos-by-cnpj.presenter';
import { FindInfosByPostalCodePresenter } from '@/core/reference/infra/presenters/find-infos-by-postal-code.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Get, Param } from '@nestjs/common';

@Controller('reference')
@Public()
export class ReferenceController {
  constructor(
    private readonly findInfosByPostalCodeUseCase: FindInfosByPostalCodeUseCase,
    private readonly findAllStatesUseCase: FindAllStatesUseCase,
    private readonly findCitiesByStateUseCase: FindCitiesByStateUseCase,
    private readonly findInfosByCnpjUseCase: FindInfosByCnpjUseCase,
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

  @ReferenceFindAllStatesDocResponse()
  @Get('/states')
  async findAllStates(): Promise<FindAllStatesPresenter> {
    const output = await this.findAllStatesUseCase.execute();
    return new FindAllStatesPresenter(output);
  }

  @ReferenceFindAllCitiesByStateDocResponse()
  @Get('/cities/state/:stateId')
  async findAllCitiesByState(
    @Param('stateId') stateId: string,
  ): Promise<FindAllCitiesByStatePresenter> {
    const output = await this.findCitiesByStateUseCase.execute({ stateId });
    return new FindAllCitiesByStatePresenter(output);
  }

  @ReferenceFindInfosByCnpjDocResponse()
  @Get('/cnpj/:cnpj')
  async findInfosByCnpj(
    @Param('cnpj') cnpj: string,
  ): Promise<FindInfosByCnpjPresenter> {
    const output = await this.findInfosByCnpjUseCase.execute({ cnpj });
    return new FindInfosByCnpjPresenter(output);
  }
}
