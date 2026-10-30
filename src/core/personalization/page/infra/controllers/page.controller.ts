import { RequiresEditLockDoc } from '@/core/establishment/edit-lock/infra/decorators/edit-lock-doc-response.decorator';
import { EditSessionId } from '@/core/establishment/edit-lock/infra/decorators/edit-session-id.decorator';
import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { DeletePageUseCase } from '@/core/personalization/page/application/usecases/delete/delete-page.usecase';
import { FindAllEstablishmentPagesUseCase } from '@/core/personalization/page/application/usecases/find-all/find-all-pages-by-establishment.usecase';
import { FindOneEstablishmentPageUseCase } from '@/core/personalization/page/application/usecases/find-one/find-one.usecase';
import { FindPublishedPageBySlugUseCase } from '@/core/personalization/page/application/usecases/find-published-page-by-slug/find-published-page-by-slug.usecase';
import { FindPublishedPagesUseCase } from '@/core/personalization/page/application/usecases/find-published-pages/find-published-pages.usecase';
import { TogglePageActiveUseCase } from '@/core/personalization/page/application/usecases/toggle-active/toggle-active-page.usecase';
import { UpdatePageUseCase } from '@/core/personalization/page/application/usecases/update/update-page.usecase';
import { FindEstablishmentPagesDocResponse } from '@/core/personalization/page/infra/decorator/find-establishment-pages-doc-response.decorator';
import { FindOneEstablishmentPageDocResponse } from '@/core/personalization/page/infra/decorator/find-one-establishment-page-doc-response.decorator';
import { FindPublishedPageBySlugDocResponse } from '@/core/personalization/page/infra/decorator/find-published-page-by-slug-doc-response.decorator';
import { FindPublishedPagesDocResponse } from '@/core/personalization/page/infra/decorator/find-published-pages-doc-response.decorator';
import { PageCreateDocResponse } from '@/core/personalization/page/infra/decorator/page-create-doc-response.decorator';
import { PageDeleteDocResponse } from '@/core/personalization/page/infra/decorator/page-delete-doc-response.decorator';
import { PageToggleActiveDocResponse } from '@/core/personalization/page/infra/decorator/page-toggle-active-doc-response.decorator';
import { PageUpdateDocResponse } from '@/core/personalization/page/infra/decorator/page-update-doc-response.decorator';
import { CreatePageDto } from '@/core/personalization/page/infra/dtos/create-page.dto';
import { ToggleActivePageDto } from '@/core/personalization/page/infra/dtos/toggle-active-page.dto';
import { UpdatePageDto } from '@/core/personalization/page/infra/dtos/update-page.dto';
import { CreatePagePresenter } from '@/core/personalization/page/infra/presenters/create-page.presenter';
import { FindEstablishmentPagesPresenter } from '@/core/personalization/page/infra/presenters/find-all-establishment-pages.presenter';
import { FindOneEstablishmentPagePresenter } from '@/core/personalization/page/infra/presenters/find-one-establishment-page.presenter';
import { FindPublishedPagesPresenter } from '@/core/personalization/page/infra/presenters/find-published-pages.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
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

@Controller('page')
export class PageController {
  constructor(
    private readonly findAllEstablishmentPagesUseCase: FindAllEstablishmentPagesUseCase,
    private readonly findOneEstablishmentPageUseCase: FindOneEstablishmentPageUseCase,
    private readonly createPageUseCase: CreatePageUseCase,
    private readonly updatePageUseCase: UpdatePageUseCase,
    private readonly deletePageUseCase: DeletePageUseCase,
    private readonly togglePageActiveUseCase: TogglePageActiveUseCase,
    private readonly findPublishedPagesUseCase: FindPublishedPagesUseCase,
    private readonly findPublishedPageBySlugUseCase: FindPublishedPageBySlugUseCase,
  ) {}

  @FindPublishedPagesDocResponse()
  @Public()
  @Get('/establishment/:establishmentId/published')
  async findPublishedPages(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
  ): Promise<FindPublishedPagesPresenter> {
    const output = await this.findPublishedPagesUseCase.execute({
      establishmentId,
    });
    return new FindPublishedPagesPresenter(output);
  }

  @FindPublishedPageBySlugDocResponse()
  @Public()
  @Get('/establishment/:establishmentId/published/:pageSlug')
  async findPublishedPageBySlug(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
    @Param('pageSlug') pageSlug: string,
  ): Promise<FindOneEstablishmentPagePresenter> {
    const output = await this.findPublishedPageBySlugUseCase.execute({
      establishmentId,
      pageSlug,
    });
    return new FindOneEstablishmentPagePresenter(output);
  }

  @FindEstablishmentPagesDocResponse()
  @Permission(Permissions.PAGE_FIND_ALL_BY_ESTABLISHMENT)
  @Get()
  async findEstablishmentPages(): Promise<FindEstablishmentPagesPresenter> {
    const output = await this.findAllEstablishmentPagesUseCase.execute();
    return new FindEstablishmentPagesPresenter(output);
  }

  @FindOneEstablishmentPageDocResponse()
  @Permission(Permissions.PAGE_FIND_ALL_BY_ESTABLISHMENT)
  @Get('/:id')
  async findOneEstablishmentPages(
    @Param('id') id: string,
  ): Promise<FindOneEstablishmentPagePresenter> {
    const output = await this.findOneEstablishmentPageUseCase.execute({ id });
    return new FindOneEstablishmentPagePresenter(output);
  }

  @PageCreateDocResponse()
  @Permission(Permissions.PAGE_CREATE)
  @Post()
  async createPage(
    @Body() createPageDto: CreatePageDto,
  ): Promise<CreatePagePresenter> {
    const output = await this.createPageUseCase.execute(createPageDto);
    return new CreatePagePresenter(output);
  }

  @PageUpdateDocResponse()
  @RequiresEditLockDoc()
  @Permission(Permissions.PAGE_UPDATE)
  @Put(':id')
  async updatePage(
    @Param('id') id: string,
    @Body() updatePageDto: UpdatePageDto,
    @EditSessionId() editSessionId?: string,
  ): Promise<void> {
    await this.updatePageUseCase.execute({
      id,
      ...updatePageDto,
      editSessionId,
    });
  }

  @PageDeleteDocResponse()
  @Permission(Permissions.PAGE_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deletePage(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deletePageUseCase.execute({ id });
  }

  @PageToggleActiveDocResponse()
  @Permission(Permissions.PAGE_UPDATE)
  @Put(':id/active')
  async toggleActive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() toggleActivePageDto: ToggleActivePageDto,
  ): Promise<void> {
    await this.togglePageActiveUseCase.execute({
      id,
      ...toggleActivePageDto,
    });
  }
}
