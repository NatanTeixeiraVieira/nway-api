import { ApiProperty } from '@nestjs/swagger';

export class CountFavoritesPresenter {
  @ApiProperty({ description: 'Total number of favorited products' })
  readonly count: number;

  constructor(output: { count: number }) {
    this.count = output.count;
  }
}
