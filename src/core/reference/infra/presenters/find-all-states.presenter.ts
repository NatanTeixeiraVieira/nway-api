import { FindAllStatesOutput } from '@/core/reference/application/usecases/find-states/find-all-states.usecase';
import { FindAllStates } from '@/shared/application/queries/state.query';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class StatesPresenter {
  @ApiProperty({ description: 'State ID' })
  id: string;

  @ApiProperty({ description: 'State name' })
  name: string;

  @ApiProperty({ description: 'State UF' })
  uf: string;

  constructor(item: FindAllStates) {
    this.id = item.id;
    this.name = item.name;
    this.uf = item.uf;
  }
}

export class FindAllStatesPresenter extends FindAllPresenter<StatesPresenter> {
  constructor(output: FindAllStatesOutput) {
    const items: StatesPresenter[] = output.items.map(
      (item) => new StatesPresenter(item),
    );

    super(items, output.meta);
  }
}
