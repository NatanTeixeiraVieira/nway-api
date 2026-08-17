import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';

export type ActivePromotionInput = {
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionActive: boolean;
  promotionStartAt: Date | null;
  promotionEndAt: Date | null;
};

export type ActivePromotion = {
  finalPrice: number;
  discountPercent: number;
};

function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function computeActivePromotion(
  product: ActivePromotionInput,
  now: Date = new Date(),
): ActivePromotion | null {
  if (
    !product.promotionActive ||
    !product.promotionType ||
    product.promotionValue == null ||
    !product.promotionStartAt ||
    !product.promotionEndAt ||
    startOfUtcDay(now) < startOfUtcDay(product.promotionStartAt) ||
    startOfUtcDay(now) > startOfUtcDay(product.promotionEndAt)
  ) {
    return null;
  }

  const rawFinalPrice =
    product.promotionType === 'percent'
      ? product.price * (1 - product.promotionValue / 100)
      : product.price - product.promotionValue;

  const finalPrice = Math.max(Math.round(rawFinalPrice * 100) / 100, 0);

  const discountPercent =
    product.promotionType === 'percent'
      ? Math.round(product.promotionValue)
      : Math.round((1 - finalPrice / product.price) * 100);

  return { finalPrice, discountPercent };
}
