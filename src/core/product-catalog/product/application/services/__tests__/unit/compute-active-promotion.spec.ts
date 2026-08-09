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

    expect(
      computeActivePromotion(product, new Date('2024-02-01T00:00:00Z')),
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
