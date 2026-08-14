import { ApiProperty } from '@nestjs/swagger';

export class ToggleFavoritePresenter {
  @ApiProperty({
    description: 'Whether the product is favorited after this toggle',
  })
  readonly isFavorited: boolean;

  constructor(output: { isFavorited: boolean }) {
    this.isFavorited = output.isFavorited;
  }
}
