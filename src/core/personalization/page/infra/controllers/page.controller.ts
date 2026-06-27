import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { DeletePageUseCase } from '@/core/personalization/page/application/usecases/delete/delete-page.usecase';
import { FindAllEstablishmentPagesUseCase } from '@/core/personalization/page/application/usecases/find-all/find-all-pages-by-establishment.usecase';
import { FindOneEstablishmentPageUseCase } from '@/core/personalization/page/application/usecases/find-one/find-one.usecase';
import { UpdatePageUseCase } from '@/core/personalization/page/application/usecases/update/update-page.usecase';
import { FindEstablishmentPagesDocResponse } from '@/core/personalization/page/infra/decorator/find-establishment-pages-doc-response.decorator';
import { FindOneEstablishmentPageDocResponse } from '@/core/personalization/page/infra/decorator/find-one-establishment-page-doc-response.decorator';
import { PageCreateDocResponse } from '@/core/personalization/page/infra/decorator/page-create-doc-response.decorator';
import { PageDeleteDocResponse } from '@/core/personalization/page/infra/decorator/page-delete-doc-response.decorator';
import { PageUpdateDocResponse } from '@/core/personalization/page/infra/decorator/page-update-doc-response.decorator';
import { CreatePageDto } from '@/core/personalization/page/infra/dtos/create-page.dto';
import { UpdatePageDto } from '@/core/personalization/page/infra/dtos/update-page.dto';
import { CreatePagePresenter } from '@/core/personalization/page/infra/presenters/create-page.presenter';
import { FindEstablishmentPagesPresenter } from '@/core/personalization/page/infra/presenters/find-all-establishment-pages.presenter';
import { FindOneEstablishmentPagePresenter } from '@/core/personalization/page/infra/presenters/find-one-establishment-page.presenter';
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

@Controller('page')
export class PageController {
  constructor(
    private readonly findAllEstablishmentPagesUseCase: FindAllEstablishmentPagesUseCase,
    private readonly findOneEstablishmentPageUseCase: FindOneEstablishmentPageUseCase,
    private readonly createPageUseCase: CreatePageUseCase,
    private readonly updatePageUseCase: UpdatePageUseCase,
    private readonly deletePageUseCase: DeletePageUseCase,
  ) {}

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
  @Permission(Permissions.PAGE_UPDATE)
  @Put(':id')
  async updatePage(
    @Param('id') id: string,
    @Body() updatePageDto: UpdatePageDto,
  ): Promise<void> {
    await this.updatePageUseCase.execute({ id, ...updatePageDto });
  }

  @PageDeleteDocResponse()
  @Permission(Permissions.PAGE_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deletePage(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deletePageUseCase.execute({ id });
  }
}
