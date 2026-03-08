import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { Promotion } from '@/core/product-catalog/product/domain/vos/promotion.vo';

describe('Promotion unit tests', () => {
  describe('constructor validation', () => {
    it('should create a valid Promotion', () => {
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() + 86400000); // 1 day later

      const promotion = new Promotion({
        type: 'percent',
        value: 10,
        showOriginal: true,
        startAt,
        endAt,
        active: true,
      });

      expect(promotion.type).toBe('percent');
      expect(promotion.value).toBe(10);
      expect(promotion.showOriginal).toBe(true);
      expect(promotion.startAt).toBe(startAt);
      expect(promotion.endAt).toBe(endAt);
      expect(promotion.active).toBe(true);
      expect(promotion.notification.hasErrors()).toBe(false);
    });

    it('should add error for invalid promotion type', () => {
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() + 86400000);

      const promotion = new Promotion({
        type: 'invalid' as any,
        value: 10,
        showOriginal: true,
        startAt,
        endAt,
        active: true,
      });

      expect(promotion.notification.hasErrors()).toBe(true);
      expect(
        promotion.notification.errors.get(
          ProductErrorCode.INVALID_PROMOTION_TYPE,
        ),
      ).toBe(ProductErrorCode.INVALID_PROMOTION_TYPE);
    });

    it('should add error for invalid promotion value', () => {
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() + 86400000);

      const promotion = new Promotion({
        type: 'percent',
        value: 0,
        showOriginal: true,
        startAt,
        endAt,
        active: true,
      });

      expect(promotion.notification.hasErrors()).toBe(true);
      expect(
        promotion.notification.errors.get(
          ProductErrorCode.INVALID_PROMOTION_VALUE,
        ),
      ).toBe(ProductErrorCode.INVALID_PROMOTION_VALUE);
    });

    it('should add error for invalid date range', () => {
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() - 1000); // before start

      const promotion = new Promotion({
        type: 'value',
        value: 5,
        showOriginal: true,
        startAt,
        endAt,
        active: true,
      });

      expect(promotion.notification.hasErrors()).toBe(true);
      expect(
        promotion.notification.errors.get(
          ProductErrorCode.INVALID_PROMOTION_DATE_RANGE,
        ),
      ).toBe(ProductErrorCode.INVALID_PROMOTION_DATE_RANGE);
    });

    it('should add error for equal date range', () => {
      const date = new Date();

      const promotion = new Promotion({
        type: 'value',
        value: 5,
        showOriginal: true,
        startAt: date,
        endAt: date,
        active: true,
      });

      expect(promotion.notification.hasErrors()).toBe(true);
      expect(
        promotion.notification.errors.get(
          ProductErrorCode.INVALID_PROMOTION_DATE_RANGE,
        ),
      ).toBe(ProductErrorCode.INVALID_PROMOTION_DATE_RANGE);
    });
  });
});
