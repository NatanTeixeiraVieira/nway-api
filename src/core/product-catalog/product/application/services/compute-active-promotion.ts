import { ESTABLISHMENT_TIMEZONE } from '@/core/establishment/company/application/services/compute-is-open-now';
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

// The promotion window is a range of calendar days, and the calendar that
// matters is the establishment's, not UTC: cutting the day at 00:00 UTC ends a
// promotion at 21:00 of its last day in America/Sao_Paulo.
function establishmentDayOrdinal(date: Date): number {
  const [{ value: year }, , { value: month }, , { value: day }] =
    new Intl.DateTimeFormat('en-CA', {
      timeZone: ESTABLISHMENT_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

  return Date.UTC(Number(year), Number(month) - 1, Number(day));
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
    establishmentDayOrdinal(now) <
      establishmentDayOrdinal(product.promotionStartAt) ||
    establishmentDayOrdinal(now) >
      establishmentDayOrdinal(product.promotionEndAt)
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
