import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Product aggregate unit tests', () => {
  const basePromotion = () => ({
    type: 'value' as PromotionType,
    value: 5,
    showOriginal: true,
    startAt: new Date('2026-01-01'),
    endAt: new Date('2026-01-31'),
    active: true,
  });

  const createProduct = (overrides: {
    price: number;
    promotion?: ReturnType<typeof basePromotion>;
  }) =>
    Product.create({
      establishmentId: new Id(),
      name: 'Product',
      price: overrides.price,
      description: null,
      active: true,
      canBeReviewed: true,
      images: null,
      promotion: overrides.promotion ?? null,
      createdBy: Id.ensure(),
    });

  it('should accept a fixed-value promotion whose value is below the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 50 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should reject a fixed-value promotion whose value exceeds the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 150 },
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      promotion: [ProductErrorCode.INVALID_PROMOTION_VALUE],
    });
  });

  it('should accept a fixed-value promotion whose value equals the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 100 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should not apply the price ceiling to a percent-type promotion', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'percent', value: 50 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });
});
