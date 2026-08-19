import { SearchEstablishmentsOutput } from '@/core/establishment/company/application/usecases/search-establishments/search-establishments.usecase';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class CityPresenter {
  @ApiProperty({ description: 'City ID' })
  id: string;

  @ApiProperty({ description: 'City name' })
  name: string;
}

class StatePresenter {
  @ApiProperty({ description: 'State ID' })
  id: string;

  @ApiProperty({ description: 'State name' })
  name: string;

  @ApiProperty({ description: 'State UF' })
  uf: string;
}

class OpeningHourWindowPresenter {
  @ApiProperty({ description: 'Weekday ID' })
  weekdayId: string;

  @ApiProperty({ description: 'Opening time (HH:mm:ss)' })
  startTime: string;

  @ApiProperty({ description: 'Closing time (HH:mm:ss)' })
  endTime: string;
}

class EstablishmentSearchItemPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Establishment storefront slug' })
  slug: string;

  @ApiProperty({ description: 'Establishment description' })
  description: string | null;

  @ApiProperty({ description: 'Establishment logo image path' })
  logoImagePath: string | null;

  @ApiProperty({ description: 'Whether the establishment is open right now' })
  isOpenNow: boolean;

  @ApiProperty({ description: 'Establishment city', type: CityPresenter })
  city: CityPresenter;

  @ApiProperty({ description: 'Establishment state', type: StatePresenter })
  state: StatePresenter;

  @ApiProperty({
    description: 'Establishment opening hours windows',
    type: [OpeningHourWindowPresenter],
  })
  openingHours: OpeningHourWindowPresenter[];

  constructor(output: SearchEstablishmentsOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.slug = output.slug;
    this.description = output.description;
    this.logoImagePath = output.logoImagePath;
    this.isOpenNow = output.isOpenNow;
    this.city = output.city;
    this.state = output.state;
    this.openingHours = output.openingHours;
  }
}

export class SearchEstablishmentsPresenter extends PaginationPresenter<
  EstablishmentSearchItemPresenter,
  SearchEstablishmentsOutput
> {
  constructor(output: SearchEstablishmentsOutput) {
    super(output, EstablishmentSearchItemPresenter);
  }
}
