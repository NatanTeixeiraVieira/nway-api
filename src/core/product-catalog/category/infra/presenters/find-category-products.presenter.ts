import { FindCategoryProductsOutput } from '@/core/product-catalog/category/application/usecases/find-category-products/find-category-products.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class CategoryProductsPresenter {
  @ApiProperty({ description: 'Product ID' })
  id: string;

  @ApiProperty({ description: 'Product name' })
  name: string;

  @ApiProperty({ description: 'Product description' })
  description: string | null;

  @ApiProperty({ description: 'Images quantity in product' })
  imagesQuantity: number;

  @ApiProperty({ description: 'Product price' })
  price: number;

  @ApiProperty({ description: 'Product main image URL (URL of first image)' })
  mainImageUrl: string;

  @ApiProperty({ description: 'Product is active' })
  active: boolean;

  @ApiProperty({ description: 'Product position in category' })
  potision: number;

  constructor(output: FindCategoryProductsOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.imagesQuantity = output.imagesQuantity;
    this.price = output.price;
    this.mainImageUrl = output.mainImageUrl;
    this.active = output.active;
    this.potision = output.potision;
  }
}

export class FindCategoryProductsPresenter extends FindAllPresenter<CategoryProductsPresenter> {
  constructor(output: FindCategoryProductsOutput) {
    const items: CategoryProductsPresenter[] = output.items.map(
      (item) => new CategoryProductsPresenter(item),
    );

    super(items, output.meta);
  }
}
