import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { FindAllEstablishmentPagesUseCase } from '@/core/personalization/page/application/usecases/find-all/find-all-pages-by-establishment.usecase';
import { PageCreateDocResponse } from '@/core/personalization/page/infra/decorator/page-create-doc-response.decorator';
import { CreatePageDto } from '@/core/personalization/page/infra/dtos/create-page.dto';
import { CreatePagePresenter } from '@/core/personalization/page/infra/presenters/create-page.presenter';
import { FindEstablishmentPagesPresenter } from '@/core/personalization/page/infra/presenters/find-all-establishment-pages.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Get, Post } from '@nestjs/common';

@Controller('page')
export class PageController {
  constructor(
    private readonly createPageUseCase: CreatePageUseCase,
    private readonly findAllEstablishmentPagesUseCase: FindAllEstablishmentPagesUseCase,
  ) {}

  @Permission(Permissions.PAGE_FIND_ALL_BY_ESTABLISHMENT)
  @Get()
  async findEstablishmentPages(): Promise<FindEstablishmentPagesPresenter> {
    const output = await this.findAllEstablishmentPagesUseCase.execute();
    return new FindEstablishmentPagesPresenter(output);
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
}
