import { FindPriceRangeOutput } from '@/core/product-catalog/product/application/usecases/find-price-range/find-price-range.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindPriceRangePresenter {
  @ApiProperty({ description: 'Minimum effective price among active products' })
  min: number;

  @ApiProperty({ description: 'Maximum effective price among active products' })
  max: number;

  constructor(output: NonNullable<FindPriceRangeOutput>) {
    this.min = output.min;
    this.max = output.max;
  }
}
