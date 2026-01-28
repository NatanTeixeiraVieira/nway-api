import { FindInfosByPostalCodeOutput } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindInfosByPostalCodePresenter {
  @ApiProperty({ description: 'State from postal code' })
  readonly state: string;

  @ApiProperty({ description: 'City from postal code' })
  readonly city: string;

  @ApiProperty({ description: 'Neighborhood from postal code' })
  readonly neighborhood: string;

  @ApiProperty({ description: 'Street from postal code' })
  readonly street: string;

  constructor(output: FindInfosByPostalCodeOutput) {
    this.state = output.state;
    this.city = output.city;
    this.neighborhood = output.neighborhood;
    this.street = output.street;
  }
}
