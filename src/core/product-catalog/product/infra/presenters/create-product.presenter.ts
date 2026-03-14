import { ProductOutput } from '@/core/product-catalog/product/application/outputs/product.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductPresenter {
  @ApiProperty({ description: 'Created product ID' })
  readonly id: string;

  constructor(output: ProductOutput) {
    this.id = output.id.value;
  }
}
