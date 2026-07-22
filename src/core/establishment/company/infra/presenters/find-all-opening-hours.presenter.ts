import { FindAllOpeningHours } from '@/core/establishment/company/application/queries/establishment.query';
import { FindAllOpeningHoursOutput } from '@/core/establishment/company/application/usecases/find-all-opening-hours/find-all-opening-hours.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class OpeningHours {
  @ApiProperty({ description: 'Opening hour ID' })
  id: string;

  @ApiProperty({ description: 'Opening hour start date' })
  startDate: string;

  @ApiProperty({ description: 'Opening hour end date' })
  endDate: string;
}

class OpeningHoursPresenter {
  @ApiProperty({ description: 'Weekday ID' })
  weekdayId: string;

  @ApiProperty({ description: 'Weekday name' })
  weekdayName: string;

  @ApiProperty({ description: 'Opening hours infos' })
  openingHours: OpeningHours[];

  constructor(item: FindAllOpeningHours) {
    this.weekdayId = item.id;
    this.weekdayName = item.name;
    this.openingHours = item.openingHours.map(({ endDate, id, startDate }) => ({
      id,
      endDate: endDate.slice(0, 5),
      startDate: startDate.slice(0, 5),
    }));
  }
}

export class FindAllOpeningHoursPresenter extends FindAllPresenter<OpeningHoursPresenter> {
  constructor(output: FindAllOpeningHoursOutput) {
    const items: OpeningHoursPresenter[] = output.items.map(
      (item) => new OpeningHoursPresenter(item),
    );

    super(items, output.meta);
  }
}
