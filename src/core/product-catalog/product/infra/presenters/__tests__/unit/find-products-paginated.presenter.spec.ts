import { FindProductsPaginatedOutput } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { FindProductsPaginatedPresenter } from '@/core/product-catalog/product/infra/presenters/find-products-paginated.presenter';

const makeItem = (
  overrides?: Partial<FindProductsPaginatedOutput['items'][number]>,
): FindProductsPaginatedOutput['items'][number] => ({
  id: 'product-id-1',
  name: 'Product Name',
  description: 'Product Description',
  imagesQuantity: 3,
  price: 99.99,
  promotionType: null,
  promotionValue: null,
  promotionShowOriginal: false,
  promotionActive: false,
  mainImageUrl: 'https://example.com/image.jpg',
  active: true,
  categories: [{ id: 'cat-1', name: 'Category 1' }],
  ...overrides,
});

const makePaginatedOutput = (
  items: FindProductsPaginatedOutput['items'],
  metaOverrides?: Partial<FindProductsPaginatedOutput['meta']>,
): FindProductsPaginatedOutput => ({
  items,
  meta: {
    itemCount: items.length,
    totalItems: items.length,
    itemsPerPage: 10,
    totalPages: 1,
    currentPage: 1,
    ...metaOverrides,
  },
});

describe('FindProductsPaginatedPresenter unit tests', () => {
  describe('ProductsPresenter (items mapping)', () => {
    it('should map basic product fields correctly', () => {
      const item = makeItem();
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0]).toMatchObject({
        id: item.id,
        name: item.name,
        description: item.description,
        imagesQuantity: item.imagesQuantity,
        price: item.price,
        mainImageUrl: item.mainImageUrl,
        active: item.active,
      });
    });

    it('should map categories correctly', () => {
      const item = makeItem({
        categories: [
          { id: 'cat-1', name: 'Category 1' },
          { id: 'cat-2', name: 'Category 2' },
        ],
      });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].categories).toEqual([
        { id: 'cat-1', name: 'Category 1' },
        { id: 'cat-2', name: 'Category 2' },
      ]);
    });

    it('should set promotion to null when promotionType is null', () => {
      const item = makeItem({ promotionType: null, promotionValue: 10 });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].promotion).toBeNull();
    });

    it('should set promotion to null when promotionValue is null', () => {
      const item = makeItem({ promotionType: 'percent', promotionValue: null });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].promotion).toBeNull();
    });

    it('should set promotion to null when both promotionType and promotionValue are null', () => {
      const item = makeItem({ promotionType: null, promotionValue: null });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].promotion).toBeNull();
    });

    it('should map promotion correctly when promotionType is "percent"', () => {
      const item = makeItem({
        promotionType: 'percent' as PromotionType,
        promotionValue: 15,
        promotionShowOriginal: true,
        promotionActive: true,
      });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].promotion).toEqual({
        type: 'percent',
        value: 15,
        showOriginal: true,
        active: true,
      });
    });

    it('should map promotion correctly when promotionType is "value"', () => {
      const item = makeItem({
        promotionType: 'value' as PromotionType,
        promotionValue: 20,
        promotionShowOriginal: false,
        promotionActive: false,
      });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].promotion).toEqual({
        type: 'value',
        value: 20,
        showOriginal: false,
        active: false,
      });
    });

    it('should map description as null when null', () => {
      const item = makeItem({ description: null });
      const output = makePaginatedOutput([item]);

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items[0].description).toBeNull();
    });

    it('should map multiple items correctly', () => {
      const items = [
        makeItem({ id: 'id-1', name: 'Product 1' }),
        makeItem({ id: 'id-2', name: 'Product 2' }),
        makeItem({ id: 'id-3', name: 'Product 3' }),
      ];
      const output = makePaginatedOutput(items, {
        itemCount: 3,
        totalItems: 3,
      });

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items).toHaveLength(3);
      expect(presenter.items[0].id).toBe('id-1');
      expect(presenter.items[1].id).toBe('id-2');
      expect(presenter.items[2].id).toBe('id-3');
    });
  });

  describe('meta mapping', () => {
    it('should map meta fields correctly', () => {
      const output = makePaginatedOutput([], {
        itemCount: 5,
        totalItems: 50,
        itemsPerPage: 10,
        totalPages: 5,
        currentPage: 2,
      });

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.meta).toEqual({
        itemCount: 5,
        totalItems: 50,
        itemsPerPage: 10,
        totalPages: 5,
        currentPage: 2,
      });
    });

    it('should handle empty items list', () => {
      const output = makePaginatedOutput([], {
        itemCount: 0,
        totalItems: 0,
        totalPages: 0,
      });

      const presenter = new FindProductsPaginatedPresenter(output);

      expect(presenter.items).toHaveLength(0);
      expect(presenter.meta.totalItems).toBe(0);
    });
  });
});
