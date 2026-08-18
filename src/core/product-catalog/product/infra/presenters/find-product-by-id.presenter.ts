import { FindProductByIdOutput } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { ApiProperty } from '@nestjs/swagger';

class CustomFieldOptionPresenter {
  @ApiProperty({ description: 'Custom field option ID' })
  id: string;

  @ApiProperty({ description: 'Custom field option label' })
  label: string;

  @ApiProperty({ description: 'Custom field option display order' })
  displayOrder: number;
}

class CustomFieldPresenter {
  @ApiProperty({ description: 'Custom field ID' })
  id: string;

  @ApiProperty({ description: 'Custom field label' })
  label: string;

  @ApiProperty({
    description: 'Custom field type',
    examples: ['text', 'radio'],
  })
  fieldType: CustomFieldType;

  @ApiProperty({ description: 'Whether the customer must answer this field' })
  required: boolean;

  @ApiProperty({ description: 'Custom field display order' })
  displayOrder: number;

  @ApiProperty({
    description: 'Custom field options',
    type: [CustomFieldOptionPresenter],
  })
  options: CustomFieldOptionPresenter[];
}

class ProductCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;
}

class ImagePresenter {
  @ApiProperty({ description: 'Image ID' })
  id: string;

  @ApiProperty({ description: 'Image path' })
  imagePath: string;

  @ApiProperty({ description: 'Image pasition in product' })
  position: number;
}

class PromotionPresenter {
  @ApiProperty({
    description: 'Product promotion type',
    examples: ['percent', 'value'],
  })
  type: PromotionType;

  @ApiProperty({ description: 'Product promotion value' })
  value: number;

  @ApiProperty({ description: 'Show original price strikethrough' })
  showOriginal: boolean;

  @ApiProperty({ description: 'Product promotion is active' })
  active: boolean;

  @ApiProperty({ description: 'Product promotion start date' })
  startAt: Date;

  @ApiProperty({ description: 'Product promotion end date' })
  endAt: Date;
}

export class FindProductByIdPresenter {
  @ApiProperty({ description: 'Product ID' })
  id: string;

  @ApiProperty({ description: 'Product name' })
  name: string;

  @ApiProperty({ description: 'Product description' })
  description: string | null;

  @ApiProperty({ description: 'Product price' })
  price: number;

  @ApiProperty({ description: 'Promotion infos' })
  promotion: PromotionPresenter | null;

  @ApiProperty({ description: 'Product is active' })
  active: boolean;

  @ApiProperty({ description: 'Product can be reviewed by customers' })
  canBeReviewed: boolean;

  @ApiProperty({ description: 'Images infos' })
  images: ImagePresenter[];

  @ApiProperty({ description: 'Categories infos' })
  categories: ProductCategoryPresenter[];

  @ApiProperty({
    description: 'Custom fields infos',
    type: [CustomFieldPresenter],
  })
  customFields: CustomFieldPresenter[];

  constructor(output: FindProductByIdOutput) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.price = output.price;
    this.promotion =
      output.promotionType &&
      output.promotionValue &&
      output.promotionStartAt &&
      output.promotionEndAt
        ? {
            type: output.promotionType,
            value: output.promotionValue,
            showOriginal: output.promotionShowOriginal,
            active: output.promotionActive,
            endAt: output.promotionEndAt,
            startAt: output.promotionStartAt,
          }
        : null;
    this.active = output.active;
    this.categories = output.categories.map(({ id, name }) => ({ id, name }));
    this.canBeReviewed = output.canBeReviewed;
    this.images = output.images.map(({ id, imagePath, position }) => ({
      id,
      imagePath,
      position,
    }));
    this.customFields = output.customFields.map((field) => ({
      id: field.id,
      label: field.label,
      fieldType: field.fieldType,
      required: field.required,
      displayOrder: field.displayOrder,
      options: field.options.map((option) => ({
        id: option.id,
        label: option.label,
        displayOrder: option.displayOrder,
      })),
    }));
  }
}
