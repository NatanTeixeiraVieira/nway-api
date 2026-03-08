import { CategoryOutput } from '@/core/product-catalog/category/application/outputs/category.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryPresenter {
  @ApiProperty({ description: 'Created category ID' })
  readonly id: string;

  constructor(output: CategoryOutput) {
    this.id = output.id.value;
  }
}
