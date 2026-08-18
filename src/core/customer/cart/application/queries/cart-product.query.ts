import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartProductView = {
  id: string;
  establishmentId: string;
  active: boolean;
};

export type CartProductCustomFieldView = {
  id: string;
  fieldType: CustomFieldType;
  options: { id: string }[];
};

export interface CartProductQuery {
  findById(productId: Id): Promise<CartProductView | null>;
  findCustomFieldsByProductId(
    productId: Id,
  ): Promise<CartProductCustomFieldView[]>;
}
