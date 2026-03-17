import { FindProductByIdOutput } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { FindProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-product-by-id.presenter';

const makeOutput = (
  overrides?: Partial<FindProductByIdOutput>,
): FindProductByIdOutput => ({
  id: 'product-id-1',
  name: 'Product Name',
  description: 'Product Description',
  price: 99.99,
  promotionType: null,
  promotionValue: null,
  promotionShowOriginal: false,
  promotionActive: false,
  promotionStartAt: null,
  promotionEndAt: null,
  active: true,
  canBeReviewed: true,
  images: [{ id: 'img-1', imagePath: '/images/product.jpg', position: 0 }],
  categories: [{ id: 'cat-1', name: 'Category 1' }],
  ...overrides,
});

describe('FindProductByIdPresenter unit tests', () => {
  describe('basic fields', () => {
    it('should map all basic fields correctly', () => {
      const output = makeOutput();

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter).toMatchObject({
        id: output.id,
        name: output.name,
        description: output.description,
        price: output.price,
        active: output.active,
        canBeReviewed: output.canBeReviewed,
      });
    });

    it('should map description as null when null', () => {
      const output = makeOutput({ description: null });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.description).toBeNull();
    });
  });

  describe('promotion mapping', () => {
    it('should set promotion to null when all promotion fields are null', () => {
      const output = makeOutput({
        promotionType: null,
        promotionValue: null,
        promotionStartAt: null,
        promotionEndAt: null,
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toBeNull();
    });

    it('should set promotion to null when promotionType is null', () => {
      const output = makeOutput({
        promotionType: null,
        promotionValue: 10,
        promotionStartAt: new Date('2025-01-01'),
        promotionEndAt: new Date('2025-12-31'),
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toBeNull();
    });

    it('should set promotion to null when promotionValue is null', () => {
      const output = makeOutput({
        promotionType: 'percent' as PromotionType,
        promotionValue: null,
        promotionStartAt: new Date('2025-01-01'),
        promotionEndAt: new Date('2025-12-31'),
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toBeNull();
    });

    it('should set promotion to null when promotionStartAt is null', () => {
      const output = makeOutput({
        promotionType: 'percent' as PromotionType,
        promotionValue: 10,
        promotionStartAt: null,
        promotionEndAt: new Date('2025-12-31'),
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toBeNull();
    });

    it('should set promotion to null when promotionEndAt is null', () => {
      const output = makeOutput({
        promotionType: 'percent' as PromotionType,
        promotionValue: 10,
        promotionStartAt: new Date('2025-01-01'),
        promotionEndAt: null,
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toBeNull();
    });

    it('should map promotion correctly when type is "percent"', () => {
      const startAt = new Date('2025-01-01');
      const endAt = new Date('2025-12-31');
      const output = makeOutput({
        promotionType: 'percent' as PromotionType,
        promotionValue: 15,
        promotionShowOriginal: true,
        promotionActive: true,
        promotionStartAt: startAt,
        promotionEndAt: endAt,
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toEqual({
        type: 'percent',
        value: 15,
        showOriginal: true,
        active: true,
        promotionStartAt: startAt,
        promotionEndAt: endAt,
      });
    });

    it('should map promotion correctly when type is "value"', () => {
      const startAt = new Date('2025-03-01');
      const endAt = new Date('2025-06-30');
      const output = makeOutput({
        promotionType: 'value' as PromotionType,
        promotionValue: 20,
        promotionShowOriginal: false,
        promotionActive: false,
        promotionStartAt: startAt,
        promotionEndAt: endAt,
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.promotion).toEqual({
        type: 'value',
        value: 20,
        showOriginal: false,
        active: false,
        promotionStartAt: startAt,
        promotionEndAt: endAt,
      });
    });
  });

  describe('images mapping', () => {
    it('should map images correctly', () => {
      const output = makeOutput({
        images: [
          { id: 'img-1', imagePath: '/images/first.jpg', position: 0 },
          { id: 'img-2', imagePath: '/images/second.jpg', position: 1 },
        ],
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.images).toEqual([
        { id: 'img-1', imagePath: '/images/first.jpg', position: 0 },
        { id: 'img-2', imagePath: '/images/second.jpg', position: 1 },
      ]);
    });

    it('should map empty images list', () => {
      const output = makeOutput({ images: [] });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.images).toEqual([]);
    });
  });

  describe('categories mapping', () => {
    it('should map categories correctly', () => {
      const output = makeOutput({
        categories: [
          { id: 'cat-1', name: 'Category 1' },
          { id: 'cat-2', name: 'Category 2' },
        ],
      });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.categories).toEqual([
        { id: 'cat-1', name: 'Category 1' },
        { id: 'cat-2', name: 'Category 2' },
      ]);
    });

    it('should map empty categories list', () => {
      const output = makeOutput({ categories: [] });

      const presenter = new FindProductByIdPresenter(output);

      expect(presenter.categories).toEqual([]);
    });
  });
});
