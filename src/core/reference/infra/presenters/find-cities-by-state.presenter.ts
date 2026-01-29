import { FindCitiesByStateOutput } from '@/core/reference/application/usecases/find-cities-by-state/find-cities-by-state.usecase';
import { FindAllCitiesByState } from '@/shared/application/queries/city.query';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class CitiesByStatePresenter {
  @ApiProperty({ description: 'City ID' })
  id: string;

  @ApiProperty({ description: 'City name' })
  name: string;

  constructor(item: FindAllCitiesByState) {
    this.id = item.id;
    this.name = item.name;
  }
}

export class FindAllCitiesByStatePresenter extends FindAllPresenter<CitiesByStatePresenter> {
  constructor(output: FindCitiesByStateOutput) {
    const items: CitiesByStatePresenter[] = output.items.map(
      (item) => new CitiesByStatePresenter(item),
    );

    super(items, output.meta);
  }
}
