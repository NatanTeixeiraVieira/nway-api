import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { Promotion } from '@/core/product-catalog/product/domain/vos/promotion.vo';

describe('Promotion VO unit tests', () => {
  const validProps = () => ({
    type: 'percent' as const,
    value: 10,
    showOriginal: true,
    startAt: new Date('2026-01-01'),
    endAt: new Date('2026-01-31'),
    active: true,
  });

  it('should build a valid promotion with no errors', () => {
    const promotion = new Promotion(validProps());

    expect(promotion.notification.hasErrors()).toBe(false);
  });

  it('should reject a type outside percent/value', () => {
    const promotion = new Promotion({
      ...validProps(),
      type: 'fixed' as never,
    });

    expect(promotion.notification.hasErrors()).toBe(true);
    expect(promotion.notification.toJSON()).toContain(
      ProductErrorCode.INVALID_PROMOTION_TYPE,
    );
  });

  it('should reject a non-positive value', () => {
    const promotion = new Promotion({ ...validProps(), value: 0 });

    expect(promotion.notification.hasErrors()).toBe(true);
    expect(promotion.notification.toJSON()).toContain(
      ProductErrorCode.INVALID_PROMOTION_VALUE,
    );
  });

  it('should reject when endAt is not after startAt', () => {
    const promotion = new Promotion({
      ...validProps(),
      startAt: new Date('2026-01-31'),
      endAt: new Date('2026-01-01'),
    });

    expect(promotion.notification.hasErrors()).toBe(true);
    expect(promotion.notification.toJSON()).toContain(
      ProductErrorCode.INVALID_PROMOTION_DATE_RANGE,
    );
  });

  it('should reject a percent value above 100', () => {
    const promotion = new Promotion({
      ...validProps(),
      type: 'percent',
      value: 150,
    });

    expect(promotion.notification.hasErrors()).toBe(true);
    expect(promotion.notification.toJSON()).toContain(
      ProductErrorCode.INVALID_PROMOTION_VALUE,
    );
  });

  it('should accept a fixed value discount above 100', () => {
    const promotion = new Promotion({
      ...validProps(),
      type: 'value',
      value: 150,
    });

    expect(promotion.notification.hasErrors()).toBe(false);
  });

  it('should reject when endAt equals startAt', () => {
    const sameInstant = new Date('2026-01-15');
    const promotion = new Promotion({
      ...validProps(),
      startAt: sameInstant,
      endAt: sameInstant,
    });

    expect(promotion.notification.hasErrors()).toBe(true);
    expect(promotion.notification.toJSON()).toContain(
      ProductErrorCode.INVALID_PROMOTION_DATE_RANGE,
    );
  });
});
