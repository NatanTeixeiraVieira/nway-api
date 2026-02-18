import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { EstablishmentRegisterDocResponse } from '@/core/establishment/company/infra/decorators/establishment-register-doc-response.decorator';
import { RegisterEstablishmentDto } from '@/core/establishment/company/infra/dtos/register-establishment.dto';
import { RegisterEstablishmentPresenter } from '@/core/establishment/company/infra/presenters/register-establishment.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Post } from '@nestjs/common';

@Controller('establishment')
export class EstablishmentController {
  constructor(
    private readonly registerEstablishmentUseCase: RegisterEstablishmentUseCase,
  ) {}

  @EstablishmentRegisterDocResponse()
  @Post('/register')
  @Public()
  async registerEstablishment(
    @Body() registerEstablishmentDto: RegisterEstablishmentDto,
  ): Promise<RegisterEstablishmentPresenter> {
    const output = await this.registerEstablishmentUseCase.execute(
      registerEstablishmentDto,
    );

    return new RegisterEstablishmentPresenter(output);
  }
}
