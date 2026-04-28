import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { PageCreateDocResponse } from '@/core/personalization/page/infra/decorator/page-create-doc-response.decorator';
import { CreatePageDto } from '@/core/personalization/page/infra/dtos/create-page.dto';
import { CreatePagePresenter } from '@/core/personalization/page/infra/presenters/create-page.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Post } from '@nestjs/common';

@Controller('page')
export class PageController {
  constructor(private readonly createPageUseCase: CreatePageUseCase) {}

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
