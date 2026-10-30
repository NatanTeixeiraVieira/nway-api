import { AcquireEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/acquire-edit-lock/acquire-edit-lock.usecase';
import { FindEditLockHolderUseCase } from '@/core/establishment/edit-lock/application/usecases/find-edit-lock-holder/find-edit-lock-holder.usecase';
import { RefreshEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/refresh-edit-lock/refresh-edit-lock.usecase';
import { ReleaseEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/release-edit-lock/release-edit-lock.usecase';
import {
  EditLockResourceType,
  EditLockResourceTypes,
} from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  AcquireEditLockDocResponse,
  FindEditLockHolderDocResponse,
  RefreshEditLockDocResponse,
  ReleaseEditLockDocResponse,
} from '@/core/establishment/edit-lock/infra/decorators/edit-lock-doc-response.decorator';
import { EditSessionId } from '@/core/establishment/edit-lock/infra/decorators/edit-session-id.decorator';
import { RefreshEditLockDto } from '@/core/establishment/edit-lock/infra/dtos/refresh-edit-lock.dto';
import {
  AcquireEditLockPresenter,
  FindEditLockHolderPresenter,
  RefreshEditLockPresenter,
} from '@/core/establishment/edit-lock/infra/presenters/edit-lock.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';

// One route group per resource type because @Permission requires every
// listed permission; each group carries the permission needed to edit that
// resource, and all of them share the same use cases.
@Controller('edit-lock')
export class EditLockController {
  constructor(
    private readonly acquireEditLockUseCase: AcquireEditLockUseCase,
    private readonly refreshEditLockUseCase: RefreshEditLockUseCase,
    private readonly releaseEditLockUseCase: ReleaseEditLockUseCase,
    private readonly findEditLockHolderUseCase: FindEditLockHolderUseCase,
  ) {}

  @AcquireEditLockDocResponse('product')
  @Permission(Permissions.PRODUCT_UPDATE)
  @HttpCode(HttpStatus.OK)
  @Post('/product/:id')
  async acquireProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<AcquireEditLockPresenter> {
    return this.acquire(EditLockResourceTypes.PRODUCT, id, sessionId);
  }

  @RefreshEditLockDocResponse('product')
  @Permission(Permissions.PRODUCT_UPDATE)
  @Put('/product/:id')
  async refreshProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefreshEditLockDto,
    @EditSessionId() sessionId?: string,
  ): Promise<RefreshEditLockPresenter> {
    return this.refresh(EditLockResourceTypes.PRODUCT, id, sessionId, dto);
  }

  @ReleaseEditLockDocResponse('product')
  @Permission(Permissions.PRODUCT_UPDATE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/product/:id')
  async releaseProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<void> {
    await this.releaseEditLockUseCase.execute({
      resourceType: EditLockResourceTypes.PRODUCT,
      resourceId: id,
      sessionId,
    });
  }

  @FindEditLockHolderDocResponse('product')
  @Permission(Permissions.PRODUCT_UPDATE)
  @Get('/product/:id')
  async findHolderProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<FindEditLockHolderPresenter> {
    const output = await this.findEditLockHolderUseCase.execute({
      resourceType: EditLockResourceTypes.PRODUCT,
      resourceId: id,
      sessionId,
    });
    return new FindEditLockHolderPresenter(output);
  }

  @AcquireEditLockDocResponse('page')
  @Permission(Permissions.PAGE_UPDATE)
  @HttpCode(HttpStatus.OK)
  @Post('/page/:id')
  async acquirePage(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<AcquireEditLockPresenter> {
    return this.acquire(EditLockResourceTypes.PAGE, id, sessionId);
  }

  @RefreshEditLockDocResponse('page')
  @Permission(Permissions.PAGE_UPDATE)
  @Put('/page/:id')
  async refreshPage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefreshEditLockDto,
    @EditSessionId() sessionId?: string,
  ): Promise<RefreshEditLockPresenter> {
    return this.refresh(EditLockResourceTypes.PAGE, id, sessionId, dto);
  }

  @ReleaseEditLockDocResponse('page')
  @Permission(Permissions.PAGE_UPDATE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/page/:id')
  async releasePage(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<void> {
    await this.releaseEditLockUseCase.execute({
      resourceType: EditLockResourceTypes.PAGE,
      resourceId: id,
      sessionId,
    });
  }

  @FindEditLockHolderDocResponse('page')
  @Permission(Permissions.PAGE_UPDATE)
  @Get('/page/:id')
  async findHolderPage(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<FindEditLockHolderPresenter> {
    const output = await this.findEditLockHolderUseCase.execute({
      resourceType: EditLockResourceTypes.PAGE,
      resourceId: id,
      sessionId,
    });
    return new FindEditLockHolderPresenter(output);
  }

  @AcquireEditLockDocResponse('role')
  @Permission(Permissions.ROLE_UPDATE)
  @HttpCode(HttpStatus.OK)
  @Post('/role/:id')
  async acquireRole(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<AcquireEditLockPresenter> {
    return this.acquire(EditLockResourceTypes.ROLE, id, sessionId);
  }

  @RefreshEditLockDocResponse('role')
  @Permission(Permissions.ROLE_UPDATE)
  @Put('/role/:id')
  async refreshRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefreshEditLockDto,
    @EditSessionId() sessionId?: string,
  ): Promise<RefreshEditLockPresenter> {
    return this.refresh(EditLockResourceTypes.ROLE, id, sessionId, dto);
  }

  @ReleaseEditLockDocResponse('role')
  @Permission(Permissions.ROLE_UPDATE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/role/:id')
  async releaseRole(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<void> {
    await this.releaseEditLockUseCase.execute({
      resourceType: EditLockResourceTypes.ROLE,
      resourceId: id,
      sessionId,
    });
  }

  @FindEditLockHolderDocResponse('role')
  @Permission(Permissions.ROLE_UPDATE)
  @Get('/role/:id')
  async findHolderRole(
    @Param('id', ParseUUIDPipe) id: string,
    @EditSessionId() sessionId?: string,
  ): Promise<FindEditLockHolderPresenter> {
    const output = await this.findEditLockHolderUseCase.execute({
      resourceType: EditLockResourceTypes.ROLE,
      resourceId: id,
      sessionId,
    });
    return new FindEditLockHolderPresenter(output);
  }

  @AcquireEditLockDocResponse('establishment (settings screen)')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @HttpCode(HttpStatus.OK)
  @Post('/establishment/settings')
  async acquireEstablishmentSettings(
    @EditSessionId() sessionId?: string,
  ): Promise<AcquireEditLockPresenter> {
    return this.acquire(
      EditLockResourceTypes.ESTABLISHMENT,
      undefined,
      sessionId,
    );
  }

  @RefreshEditLockDocResponse('establishment (settings screen)')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @Put('/establishment/settings')
  async refreshEstablishmentSettings(
    @Body() dto: RefreshEditLockDto,
    @EditSessionId() sessionId?: string,
  ): Promise<RefreshEditLockPresenter> {
    return this.refresh(
      EditLockResourceTypes.ESTABLISHMENT,
      undefined,
      sessionId,
      dto,
    );
  }

  @ReleaseEditLockDocResponse('establishment (settings screen)')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/establishment/settings')
  async releaseEstablishmentSettings(
    @EditSessionId() sessionId?: string,
  ): Promise<void> {
    await this.releaseEditLockUseCase.execute({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: undefined,
      sessionId,
    });
  }

  @FindEditLockHolderDocResponse('establishment (settings screen)')
  @Permission(Permissions.COMPANY_UPDATE_SETTINGS)
  @Get('/establishment/settings')
  async findHolderEstablishmentSettings(
    @EditSessionId() sessionId?: string,
  ): Promise<FindEditLockHolderPresenter> {
    const output = await this.findEditLockHolderUseCase.execute({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: undefined,
      sessionId,
    });
    return new FindEditLockHolderPresenter(output);
  }

  @AcquireEditLockDocResponse('establishment (personalization screen)')
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  @HttpCode(HttpStatus.OK)
  @Post('/establishment/personalization')
  async acquireEstablishmentPersonalization(
    @EditSessionId() sessionId?: string,
  ): Promise<AcquireEditLockPresenter> {
    return this.acquire(
      EditLockResourceTypes.ESTABLISHMENT,
      undefined,
      sessionId,
    );
  }

  @RefreshEditLockDocResponse('establishment (personalization screen)')
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  @Put('/establishment/personalization')
  async refreshEstablishmentPersonalization(
    @Body() dto: RefreshEditLockDto,
    @EditSessionId() sessionId?: string,
  ): Promise<RefreshEditLockPresenter> {
    return this.refresh(
      EditLockResourceTypes.ESTABLISHMENT,
      undefined,
      sessionId,
      dto,
    );
  }

  @ReleaseEditLockDocResponse('establishment (personalization screen)')
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/establishment/personalization')
  async releaseEstablishmentPersonalization(
    @EditSessionId() sessionId?: string,
  ): Promise<void> {
    await this.releaseEditLockUseCase.execute({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: undefined,
      sessionId,
    });
  }

  @FindEditLockHolderDocResponse('establishment (personalization screen)')
  @Permission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION)
  @Get('/establishment/personalization')
  async findHolderEstablishmentPersonalization(
    @EditSessionId() sessionId?: string,
  ): Promise<FindEditLockHolderPresenter> {
    const output = await this.findEditLockHolderUseCase.execute({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      resourceId: undefined,
      sessionId,
    });
    return new FindEditLockHolderPresenter(output);
  }

  private async acquire(
    resourceType: EditLockResourceType,
    resourceId: string | undefined,
    sessionId: string | undefined,
  ): Promise<AcquireEditLockPresenter> {
    const output = await this.acquireEditLockUseCase.execute({
      resourceType,
      resourceId,
      sessionId,
    });
    return new AcquireEditLockPresenter(output);
  }

  private async refresh(
    resourceType: EditLockResourceType,
    resourceId: string | undefined,
    sessionId: string | undefined,
    dto: RefreshEditLockDto,
  ): Promise<RefreshEditLockPresenter> {
    const output = await this.refreshEditLockUseCase.execute({
      resourceType,
      resourceId,
      sessionId,
      active: dto.active,
    });
    return new RefreshEditLockPresenter(output);
  }
}
