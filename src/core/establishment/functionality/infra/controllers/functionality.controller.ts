import { FindAllRolesFuncionalitiesUseCase } from '@/core/establishment/functionality/application/usecases/find-all-roles-funcionalities/find-all-roles-funcionalities.usecase';
import { FindAllFunctionalitiesPresenter } from '@/core/establishment/functionality/infra/presenters/find-all-funcionalities.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Get } from '@nestjs/common';

@Controller('functionality')
export class FunctionalityController {
  constructor(
    private readonly findAllRolesFuncionalitiesUseCase: FindAllRolesFuncionalitiesUseCase,
  ) {}

  @Get()
  async findAllFunctionalities(): Promise<FindAllFunctionalitiesPresenter> {
    const output = await this.findAllRolesFuncionalitiesUseCase.execute();
    return new FindAllFunctionalitiesPresenter(output);
  }
}
