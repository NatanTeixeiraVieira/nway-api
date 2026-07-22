import { FindWeekday } from '@/core/establishment/company/application/queries/establishment.query';
import { FindAllWeekdaysOutput } from '@/core/establishment/company/application/usecases/find-all-weekdays/find-all-weekdays.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class WeekdayPresenter {
  @ApiProperty({ description: 'Weekday ID' })
  id: string;

  @ApiProperty({ description: 'Weekday name' })
  name: string;

  @ApiProperty({ description: 'Weekday short name' })
  shortName: string;

  constructor(item: FindWeekday) {
    this.id = item.id;
    this.name = item.name;
    this.shortName = item.shortName;
  }
}

export class FindAllWeekdaysPresenter extends FindAllPresenter<WeekdayPresenter> {
  constructor(output: FindAllWeekdaysOutput) {
    const items: WeekdayPresenter[] = output.items.map(
      (item) => new WeekdayPresenter(item),
    );

    super(items, output.meta);
  }
}
