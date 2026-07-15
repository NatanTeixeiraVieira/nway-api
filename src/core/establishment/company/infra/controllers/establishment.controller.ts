import { CongigurePersonalizationUseCase } from '@/core/establishment/company/application/usecases/configure-personalization/configure-personalization.usecase';
import { FindAllFontsUseCase } from '@/core/establishment/company/application/usecases/find-all-fonts/find-all-fonts.usecase';
import { FindEstablishmentSettingsUseCase } from '@/core/establishment/company/application/usecases/find-establishment-settings/find-establishment-settings.usecase';
import { FindPersonalizationSettingsUseCase } from '@/core/establishment/company/application/usecases/find-personalization-settings/find-personalization-settings.usecase';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { UpdateSettingsUseCase } from '@/core/establishment/company/application/usecases/update-settings/update-settings.usecase';
import { EstablishmentConfigurePersonalizationDocResponse } from '@/core/establishment/company/infra/decorators/establishment-configure-personzalization-doc-response.decorator';
import { EstablishmentRegisterDocResponse } from '@/core/establishment/company/infra/decorators/establishment-register-doc-response.decorator';
import { ReferenceFindAllFontsDocResponse } from '@/core/establishment/company/infra/decorators/reference-find-all-states-doc-response.decorator';
import { CongiguraPersonalizationMultipartDto } from '@/core/establishment/company/infra/dtos/configure-personalization.dto';
import { RegisterEstablishmentDto } from '@/core/establishment/company/infra/dtos/register-establishment.dto';
import { UpdateSettingsDto } from '@/core/establishment/company/infra/dtos/update-settings.dto';
import { FindAllFontsPresenter } from '@/core/establishment/company/infra/presenters/find-all-fonts.presenter';
import { FindEstablishmentSettingsPresenter } from '@/core/establishment/company/infra/presenters/find-establishment-settings.presenter';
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
    private readonly congiguraPersonalizationUseCase: CongigurePersonalizationUseCase,
    private readonly findAllFontsUseCase: FindAllFontsUseCase,
    private readonly findPersonalizationSettingsUseCase: FindPersonalizationSettingsUseCase,
    private readonly updateSettingsUseCase: UpdateSettingsUseCase,
    private readonly findEstablishmentSettingsUseCase: FindEstablishmentSettingsUseCase,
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

  @Put('/update-settings')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  async updateSettings(
    @Body() updateSettingsDto: UpdateSettingsDto,
  ): Promise<void> {
    return await this.updateSettingsUseCase.execute(updateSettingsDto);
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

  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @Get('/settings')
  async findEstablishmentSettings(): Promise<FindEstablishmentSettingsPresenter> {
    const output = await this.findEstablishmentSettingsUseCase.execute();
    return new FindEstablishmentSettingsPresenter(output);
  }
}
