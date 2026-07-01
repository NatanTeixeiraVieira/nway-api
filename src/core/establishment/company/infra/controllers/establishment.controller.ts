import { CongiguraPersonalizationUseCase } from '@/core/establishment/company/application/usecases/configure-personalization/configure-personalization.usecase';
import { FindAllFontsUseCase } from '@/core/establishment/company/application/usecases/find-all-fonts/find-all-fonts.usecase';
import { FindPersonalizationSettingsUseCase } from '@/core/establishment/company/application/usecases/find-personalization-settings/find-personalization-settings.usecase';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { EstablishmentConfigurePersonalizationDocResponse } from '@/core/establishment/company/infra/decorators/establishment-configure-personzalization-doc-response.decorator';
import { EstablishmentRegisterDocResponse } from '@/core/establishment/company/infra/decorators/establishment-register-doc-response.decorator';
import { ReferenceFindAllFontsDocResponse } from '@/core/establishment/company/infra/decorators/reference-find-all-states-doc-response.decorator';
import { CongiguraPersonalizationMultipartDto } from '@/core/establishment/company/infra/dtos/configure-personalization.dto';
import { RegisterEstablishmentDto } from '@/core/establishment/company/infra/dtos/register-establishment.dto';
import { FindAllFontsPresenter } from '@/core/establishment/company/infra/presenters/find-all-fonts.presenter';
import { FindPersonalizationSettingsPresenter } from '@/core/establishment/company/infra/presenters/find-personalization-settings.presenter';
import { RegisterEstablishmentPresenter } from '@/core/establishment/company/infra/presenters/register-establishment.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Multipart } from '@/shared/infra/decorators/common/multipart.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Get, Post, Put } from '@nestjs/common';

@Controller('establishment')
export class EstablishmentController {
  constructor(
    private readonly registerEstablishmentUseCase: RegisterEstablishmentUseCase,
    private readonly congiguraPersonalizationUseCase: CongiguraPersonalizationUseCase,
    private readonly findAllFontsUseCase: FindAllFontsUseCase,
    private readonly findPersonalizationSettingsUseCase: FindPersonalizationSettingsUseCase,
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

  @EstablishmentConfigurePersonalizationDocResponse()
  @Put('/configure-personalization')
  @Multipart()
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  async configurePersonalization(
    @Body() configurePersonalizationDto: CongiguraPersonalizationMultipartDto,
  ): Promise<void> {
    return await this.congiguraPersonalizationUseCase.execute({
      ...configurePersonalizationDto.dto,
      faviconImage: configurePersonalizationDto.faviconImage?.[0] ?? null,
      logoImage: configurePersonalizationDto.logoImage?.[0] ?? null,
    });
  }

  @ReferenceFindAllFontsDocResponse()
  @Permission(Permissions.COMPANY_VIEW_PERSONALIZATION)
  @Get('/fonts')
  async findAllCitiesByState(): Promise<FindAllFontsPresenter> {
    const output = await this.findAllFontsUseCase.execute();
    return new FindAllFontsPresenter(output);
  }

  @ReferenceFindAllFontsDocResponse()
  @Permission(Permissions.COMPANY_VIEW_PERSONALIZATION)
  @Get('/personalization-settings')
  async findPersonalizationSettings(): Promise<FindPersonalizationSettingsPresenter> {
    const output = await this.findPersonalizationSettingsUseCase.execute();
    return new FindPersonalizationSettingsPresenter(output);
  }
}
