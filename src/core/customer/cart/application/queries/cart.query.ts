import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartItemCustomFieldOptionView = {
  id: string;
  label: string;
  displayOrder: number;
};

export type CartItemCustomFieldView = {
  id: string;
  label: string;
  fieldType: CustomFieldType;
  required: boolean;
  displayOrder: number;
  options: CartItemCustomFieldOptionView[];
  currentAnswer: {
    answerText: string | null;
    answerOptionId: string | null;
  } | null;
};

export type CartItemView = {
  id: string;
  productId: string;
  name: string;
  mainImagePath: string | null;
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionShowOriginal: boolean;
  promotionActive: boolean;
  promotionStartAt: Date | null;
  promotionEndAt: Date | null;
  quantity: number;
  active: boolean;
  customFields: CartItemCustomFieldView[];
};

export type CartView = {
  establishmentId: string | null;
  items: CartItemView[];
};

export interface CartQuery {
  findCartByCustomerId(customerId: Id): Promise<CartView>;
  findCartEstablishmentId(customerId: Id): Promise<Id | null>;
}
