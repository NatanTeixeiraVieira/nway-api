import { FindPublicCategoriesOutput } from '@/core/product-catalog/category/application/usecases/find-public-categories/find-public-categories.usecase';
import { ApiProperty } from '@nestjs/swagger';

class PublicCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;

  constructor(output: FindPublicCategoriesOutput[number]) {
    this.id = output.id;
    this.name = output.name;
  }
}

export class FindPublicCategoriesPresenter {
  @ApiProperty({ type: [PublicCategoryPresenter] })
  items: PublicCategoryPresenter[];

  constructor(output: FindPublicCategoriesOutput) {
    this.items = output.map((item) => new PublicCategoryPresenter(item));
  }
}
