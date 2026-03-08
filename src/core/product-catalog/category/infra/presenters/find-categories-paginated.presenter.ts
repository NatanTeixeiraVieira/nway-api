import { FindCategoriesPaginated } from '@/core/product-catalog/category/application/queries/category.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class CategoriesPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;

  @ApiProperty({ description: 'Category position in the list' })
  position: number;

  constructor(output: FindCategoriesPaginated['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.position = output.position;
  }
}

export class FindCategoriesPaginatedPresenter extends PaginationPresenter<CategoriesPresenter> {
  constructor(output: FindCategoriesPaginated) {
    super(output, CategoriesPresenter);
  }
}
