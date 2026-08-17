import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartItemView = {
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
};

export type CartView = {
  establishmentId: string | null;
  items: CartItemView[];
};

export interface CartQuery {
  findCartByCustomerId(customerId: Id): Promise<CartView>;
  findCartEstablishmentId(customerId: Id): Promise<Id | null>;
}
