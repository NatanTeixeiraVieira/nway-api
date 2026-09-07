import {
  ActivePromotionInput,
  computeActivePromotion,
} from '@/core/product-catalog/product/application/services/compute-active-promotion';

describe('computeActivePromotion unit tests', () => {
  const makeProduct = (
    override: Partial<ActivePromotionInput> = {},
  ): ActivePromotionInput => ({
    price: 100,
    promotionType: 'percent',
    promotionValue: 20,
    promotionActive: true,
    promotionStartAt: new Date('2024-01-01T00:00:00Z'),
    promotionEndAt: new Date('2024-01-31T23:59:59Z'),
    ...override,
  });

  const now = new Date('2024-01-15T12:00:00Z');

  it('should return null when promotionActive is false', () => {
    const product = makeProduct({ promotionActive: false });

    expect(computeActivePromotion(product, now)).toBeNull();
  });

  it('should return null when now is before promotionStartAt', () => {
    const product = makeProduct();

    expect(
      computeActivePromotion(product, new Date('2023-12-31T00:00:00Z')),
    ).toBeNull();
  });

  it('should return null when now is after promotionEndAt', () => {
    const product = makeProduct();

    // 2024-02-01 09:00 in America/Sao_Paulo, a day past the window.
    expect(
      computeActivePromotion(product, new Date('2024-02-01T12:00:00Z')),
    ).toBeNull();
  });

  it('should already be active for the whole establishment day the promotion starts on, even if now is earlier in the day than the stored start time', () => {
    const product = makeProduct({
      promotionStartAt: new Date('2024-01-15T15:00:00Z'),
    });

    // 2024-01-15 05:00 in America/Sao_Paulo.
    expect(
      computeActivePromotion(product, new Date('2024-01-15T08:00:00Z')),
    ).not.toBeNull();
  });

  it('should stay active until the end of the last day in the establishment timezone, not until the end of the UTC day', () => {
    const product = makeProduct({
      promotionEndAt: new Date('2024-01-15T08:00:00Z'),
    });

    // 2024-01-15 22:00 in America/Sao_Paulo — already 2024-01-16 in UTC, so
    // cutting the day at 00:00 UTC would have ended the promotion three hours
    // early for the establishment.
    expect(
      computeActivePromotion(product, new Date('2024-01-16T01:00:00Z')),
    ).not.toBeNull();
  });

  it('should end once the establishment day is past the last day of the window', () => {
    const product = makeProduct({
      promotionEndAt: new Date('2024-01-15T08:00:00Z'),
    });

    // 2024-01-16 00:30 in America/Sao_Paulo.
    expect(
      computeActivePromotion(product, new Date('2024-01-16T03:30:00Z')),
    ).toBeNull();
  });

  it('should compute the final price and discount percent for a percent-type promotion', () => {
    const product = makeProduct({
      price: 100,
      promotionType: 'percent',
      promotionValue: 20,
    });

    expect(computeActivePromotion(product, now)).toEqual({
      finalPrice: 80,
      discountPercent: 20,
    });
  });

  it('should compute the final price and discount percent for a value-type promotion', () => {
    const product = makeProduct({
      price: 100,
      promotionType: 'value',
      promotionValue: 30,
    });

    expect(computeActivePromotion(product, now)).toEqual({
      finalPrice: 70,
      discountPercent: 30,
    });
  });

  it('should never return a negative final price for a value-type promotion larger than the price', () => {
    const product = makeProduct({
      price: 50,
      promotionType: 'value',
      promotionValue: 80,
    });

    expect(computeActivePromotion(product, now)).toEqual({
      finalPrice: 0,
      discountPercent: 100,
    });
  });
});
