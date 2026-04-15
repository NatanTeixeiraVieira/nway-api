import { FindAllRolesFuncionalitiesOutput } from '@/core/establishment/functionality/application/usecases/find-all-roles-funcionalities/find-all-roles-funcionalities.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class FuncionalitiesPresenter {
  @ApiProperty({ description: 'Funcionality ID' })
  id: string;

  @ApiProperty({ description: 'Funcionality name' })
  name: string;

  @ApiProperty({ description: 'Funcionality description in the list' })
  description: string;

  constructor(output: FindAllRolesFuncionalitiesOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
  }
}

export class FindAllFunctionalitiesPresenter extends FindAllPresenter<FuncionalitiesPresenter> {
  constructor(output: FindAllRolesFuncionalitiesOutput) {
    const items: FuncionalitiesPresenter[] = output.items.map(
      (item) => new FuncionalitiesPresenter(item),
    );

    super(items, output.meta);
  }
}
