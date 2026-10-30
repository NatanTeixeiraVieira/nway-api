import { EditLockEditorPresenter } from '@/core/establishment/edit-lock/infra/presenters/edit-lock.presenter';
import { FindProductsPaginatedOutput } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class ProductCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;
}

class PromotionPresenter {
  @ApiProperty({
    description: 'Product promotion type',
    examples: ['percent', 'value'],
  })
  type: PromotionType | null;

  @ApiProperty({ description: 'Product promotion value' })
  value: number | null;

  @ApiProperty({ description: 'Show original price strikethrough' })
  showOriginal: boolean;

  @ApiProperty({ description: 'Product promotion is active' })
  active: boolean;

  @ApiProperty({
    description:
      'Whether the promotion is discounting the price right now, i.e. it is active and today falls inside its date window',
  })
  inEffect: boolean;
}

class ProductsPresenter {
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

  @ApiProperty({ description: 'Promotion infos' })
  promotion: PromotionPresenter | null;

  @ApiProperty({ description: 'Product main image URL (URL of first image)' })
  mainImageUrl: string;

  @ApiProperty({ description: 'Product is active' })
  active: boolean;

  @ApiProperty({ description: 'Categories infos' })
  categories: ProductCategoryPresenter[];

  @ApiProperty({
    description: 'Collaborator currently editing the product, if any',
    type: EditLockEditorPresenter,
    nullable: true,
  })
  editingBy: EditLockEditorPresenter | null;

  constructor(output: FindProductsPaginatedOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.imagesQuantity = output.imagesQuantity;
    this.price = output.price;
    this.promotion =
      output.promotionType && output.promotionValue
        ? {
            type: output.promotionType,
            value: output.promotionValue,
            showOriginal: output.promotionShowOriginal,
            active: output.promotionActive,
            inEffect: output.promotionInEffect,
          }
        : null;
    this.mainImageUrl = output.mainImageUrl;
    this.active = output.active;
    this.categories = output.categories.map(({ id, name }) => ({ id, name }));
    this.editingBy = output.editingBy
      ? new EditLockEditorPresenter(output.editingBy)
      : null;
  }
}

export class FindProductsPaginatedPresenter extends PaginationPresenter<
  ProductsPresenter,
  FindProductsPaginatedOutput
> {
  constructor(output: FindProductsPaginatedOutput) {
    super(output, ProductsPresenter);
  }
}
