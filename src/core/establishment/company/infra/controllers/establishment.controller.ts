import { RequiresEditLockDoc } from '@/core/establishment/edit-lock/infra/decorators/edit-lock-doc-response.decorator';
import { EditSessionId } from '@/core/establishment/edit-lock/infra/decorators/edit-session-id.decorator';
import { CongigurePersonalizationUseCase } from '@/core/establishment/company/application/usecases/configure-personalization/configure-personalization.usecase';
import { ConfirmEstablishmentReactivationUseCase } from '@/core/establishment/company/application/usecases/confirm-reactivation/confirm-establishment-reactivation.usecase';
import { ConfirmEstablishmentReactivationDto } from '@/core/establishment/company/infra/dtos/confirm-establishment-reactivation.dto';
import { CreateOpeningHourUseCase } from '@/core/establishment/company/application/usecases/create-opening-hour/create-opening-hour.usecase';
import { DeactivateAccountUseCase } from '@/core/establishment/company/application/usecases/deactivate-account/deactivate-account.usecase';
import { DeleteOpeningHourUseCase } from '@/core/establishment/company/application/usecases/delete-opening-hour/delete-opening-hour.usecase';
import { FindAllFontsUseCase } from '@/core/establishment/company/application/usecases/find-all-fonts/find-all-fonts.usecase';
import { FindEstablishmentBySlugUseCase } from '@/core/establishment/company/application/usecases/find-by-slug/find-establishment-by-slug.usecase';
import { FindOpeningHoursPaginatedUseCase } from '@/core/establishment/company/application/usecases/find-all-opening-hours/find-all-opening-hours.usecase';
import { FindWeekdaysPaginatedUseCase } from '@/core/establishment/company/application/usecases/find-all-weekdays/find-all-weekdays.usecase';
import { FindEstablishmentSettingsUseCase } from '@/core/establishment/company/application/usecases/find-establishment-settings/find-establishment-settings.usecase';
import { FindPersonalizationSettingsUseCase } from '@/core/establishment/company/application/usecases/find-personalization-settings/find-personalization-settings.usecase';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { SearchEstablishmentsUseCase } from '@/core/establishment/company/application/usecases/search-establishments/search-establishments.usecase';
import { UpdateOpeningHourUseCase } from '@/core/establishment/company/application/usecases/update-opening-hour/update-opening-hour.usecase';
import { UpdateSettingsUseCase } from '@/core/establishment/company/application/usecases/update-settings/update-settings.usecase';
import { EstablishmentConfigurePersonalizationDocResponse } from '@/core/establishment/company/infra/decorators/establishment-configure-personzalization-doc-response.decorator';
import { EstablishmentRegisterDocResponse } from '@/core/establishment/company/infra/decorators/establishment-register-doc-response.decorator';
import { FindEstablishmentBySlugDocResponse } from '@/core/establishment/company/infra/decorators/find-establishment-by-slug-doc-response.decorator';
import { ReferenceFindAllFontsDocResponse } from '@/core/establishment/company/infra/decorators/reference-find-all-states-doc-response.decorator';
import { CongiguraPersonalizationMultipartDto } from '@/core/establishment/company/infra/dtos/configure-personalization.dto';
import { CreateOpeningHourDto } from '@/core/establishment/company/infra/dtos/create-opening-hour.dto';
import { RegisterEstablishmentDto } from '@/core/establishment/company/infra/dtos/register-establishment.dto';
import { SearchEstablishmentsQueryDto } from '@/core/establishment/company/infra/dtos/search-establishments.dto';
import { UpdateOpeningHourDto } from '@/core/establishment/company/infra/dtos/update-opening-hour.dto';
import { UpdateSettingsDto } from '@/core/establishment/company/infra/dtos/update-settings.dto';
import { CreateOpeningHourPresenter } from '@/core/establishment/company/infra/presenters/create-opening-hour.presenter';
import { FindAllFontsPresenter } from '@/core/establishment/company/infra/presenters/find-all-fonts.presenter';
import { FindAllOpeningHoursPresenter } from '@/core/establishment/company/infra/presenters/find-all-opening-hours.presenter';
import { FindAllWeekdaysPresenter } from '@/core/establishment/company/infra/presenters/find-all-weekdays.presenter';
import { FindEstablishmentBySlugPresenter } from '@/core/establishment/company/infra/presenters/find-establishment-by-slug.presenter';
import { FindEstablishmentSettingsPresenter } from '@/core/establishment/company/infra/presenters/find-establishment-settings.presenter';
import { FindPersonalizationSettingsPresenter } from '@/core/establishment/company/infra/presenters/find-personalization-settings.presenter';
import { RegisterEstablishmentPresenter } from '@/core/establishment/company/infra/presenters/register-establishment.presenter';
import { SearchEstablishmentsPresenter } from '@/core/establishment/company/infra/presenters/search-establishments.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Role } from '@/shared/domain/auth/roles/roles';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Roles } from '@/shared/infra/auth/decorators/role.decorator';
import { Multipart } from '@/shared/infra/decorators/common/multipart.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

@Controller('establishment')
export class EstablishmentController {
  constructor(
    private readonly registerEstablishmentUseCase: RegisterEstablishmentUseCase,
    private readonly congiguraPersonalizationUseCase: CongigurePersonalizationUseCase,
    private readonly findAllFontsUseCase: FindAllFontsUseCase,
    private readonly findPersonalizationSettingsUseCase: FindPersonalizationSettingsUseCase,
    private readonly updateSettingsUseCase: UpdateSettingsUseCase,
    private readonly findEstablishmentSettingsUseCase: FindEstablishmentSettingsUseCase,
    private readonly createOpeningHourUseCase: CreateOpeningHourUseCase,
    private readonly updateOpeningHourUseCase: UpdateOpeningHourUseCase,
    private readonly deleteOpeningHourUseCase: DeleteOpeningHourUseCase,
    private readonly findWeekdaysPaginatedUseCase: FindWeekdaysPaginatedUseCase,
    private readonly findOpeningHoursPaginatedUseCase: FindOpeningHoursPaginatedUseCase,
    private readonly deactivateAccountUseCase: DeactivateAccountUseCase,
    private readonly searchEstablishmentsUseCase: SearchEstablishmentsUseCase,
    private readonly findEstablishmentBySlugUseCase: FindEstablishmentBySlugUseCase,
    private readonly confirmEstablishmentReactivationUseCase: ConfirmEstablishmentReactivationUseCase,
  ) {}

  @ApiOperation({
    summary:
      'Confirm the single-use reactivation link sent after a super-admin starts reactivation (RF031)',
  })
  @Public()
  @Post('/:id/confirm-reactivation')
  async confirmReactivation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ConfirmEstablishmentReactivationDto,
  ) {
    return await this.confirmEstablishmentReactivationUseCase.execute({
      establishmentId: id,
      token: dto.token,
    });
  }

  @Public()
  @Get('/search')
  async searchEstablishments(
    @Query() dto: SearchEstablishmentsQueryDto,
  ): Promise<SearchEstablishmentsPresenter> {
    const output = await this.searchEstablishmentsUseCase.execute({
      pagination: dto,
      search: dto.search,
      stateId: dto.stateId,
      cityId: dto.cityId,
    });

    return new SearchEstablishmentsPresenter(output);
  }

  @FindEstablishmentBySlugDocResponse()
  @Public()
  @Get('/by-slug/:slug')
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<FindEstablishmentBySlugPresenter> {
    const output = await this.findEstablishmentBySlugUseCase.execute({
      slug,
    });

    return new FindEstablishmentBySlugPresenter(output);
  }

  @EstablishmentRegisterDocResponse()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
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

  @RequiresEditLockDoc()
  @Put('/update-settings')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  async updateSettings(
    @Body() updateSettingsDto: UpdateSettingsDto,
    @EditSessionId() editSessionId?: string,
  ): Promise<void> {
    return await this.updateSettingsUseCase.execute({
      ...updateSettingsDto,
      editSessionId,
    });
  }

  @Put('/deactivate')
  @Roles(Role.ESTABLISHMENT_ADMIN)
  async deactivateAccount(): Promise<void> {
    return await this.deactivateAccountUseCase.execute();
  }

  @EstablishmentConfigurePersonalizationDocResponse()
  @RequiresEditLockDoc()
  @Put('/configure-personalization')
  @Multipart()
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  async configurePersonalization(
    @Body() configurePersonalizationDto: CongiguraPersonalizationMultipartDto,
    @EditSessionId() editSessionId?: string,
  ): Promise<void> {
    return await this.congiguraPersonalizationUseCase.execute({
      ...configurePersonalizationDto.dto,
      editSessionId,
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

  @Permission(Permissions.COMPANY_VIEW_OPENING_HOUR)
  @Get('/weekday')
  async findAllWeekdays(): Promise<FindAllWeekdaysPresenter> {
    const output = await this.findWeekdaysPaginatedUseCase.execute();
    return new FindAllWeekdaysPresenter(output);
  }

  @Permission(Permissions.COMPANY_VIEW_OPENING_HOUR)
  @Get('/opening-hour')
  async findAllOpeningHours(): Promise<FindAllOpeningHoursPresenter> {
    const output = await this.findOpeningHoursPaginatedUseCase.execute();
    return new FindAllOpeningHoursPresenter(output);
  }

  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @Get('/settings')
  async findEstablishmentSettings(): Promise<FindEstablishmentSettingsPresenter> {
    const output = await this.findEstablishmentSettingsUseCase.execute();
    return new FindEstablishmentSettingsPresenter(output);
  }

  @Permission(Permissions.COMPANY_CREATE_OPENING_HOUR)
  @Post('/opening-hour')
  async createOpeningHour(
    @Body() createOpeningHourDto: CreateOpeningHourDto,
  ): Promise<CreateOpeningHourPresenter> {
    const output =
      await this.createOpeningHourUseCase.execute(createOpeningHourDto);

    return new CreateOpeningHourPresenter(output);
  }

  @Permission(Permissions.COMPANY_UPDATE_OPENING_HOUR)
  @Put('/opening-hour/:openingHourId')
  async updateOpeningHour(
    @Param('openingHourId', ParseUUIDPipe) openingHourId: string,
    @Body() updateOpeningHourDto: UpdateOpeningHourDto,
  ): Promise<void> {
    return await this.updateOpeningHourUseCase.execute({
      ...updateOpeningHourDto,
      openingHourId,
    });
  }

  @Permission(Permissions.COMPANY_DELETE_OPENING_HOUR)
  @Delete('/opening-hour/:openingHourId')
  async deleteOpeningHour(
    @Param('openingHourId', ParseUUIDPipe) openingHourId: string,
  ): Promise<void> {
    return await this.deleteOpeningHourUseCase.execute({ openingHourId });
  }
}
