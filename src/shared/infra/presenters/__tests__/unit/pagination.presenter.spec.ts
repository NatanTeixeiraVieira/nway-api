import {
  PaginatedInput,
  PaginationPresenter,
} from '@/shared/infra/presenters/pagination.presenter';

class StubItemOutput {
  value: string;

  constructor(input: { raw: string }) {
    this.value = input.raw.toUpperCase();
  }
}

const makeInput = (
  items: { raw: string }[],
  metaOverrides?: Partial<PaginatedInput<{ raw: string }>['meta']>,
): PaginatedInput<{ raw: string }> => ({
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

describe('PaginationPresenter unit tests', () => {
  describe('items mapping', () => {
    it('should map items using the provided ItemClass constructor', () => {
      const input = makeInput([{ raw: 'hello' }, { raw: 'world' }]);

      const presenter = new PaginationPresenter(input, StubItemOutput);

      expect(presenter.items).toEqual([{ value: 'HELLO' }, { value: 'WORLD' }]);
    });

    it('should return an empty array when items is empty', () => {
      const input = makeInput([]);

      const presenter = new PaginationPresenter(input, StubItemOutput);

      expect(presenter.items).toHaveLength(0);
      expect(presenter.items).toEqual([]);
    });

    it('should instantiate ItemClass for each item individually', () => {
      const constructorSpy = jest.fn().mockImplementation((item) => ({
        value: item.raw,
      }));
      const input = makeInput([{ raw: 'a' }, { raw: 'b' }, { raw: 'c' }]);

      new PaginationPresenter(input, constructorSpy as any);

      expect(constructorSpy).toHaveBeenCalledTimes(3);
      expect(constructorSpy).toHaveBeenNthCalledWith(1, { raw: 'a' });
      expect(constructorSpy).toHaveBeenNthCalledWith(2, { raw: 'b' });
      expect(constructorSpy).toHaveBeenNthCalledWith(3, { raw: 'c' });
    });
  });

  describe('meta mapping', () => {
    it('should assign meta directly from input', () => {
      const input = makeInput([], {
        itemCount: 5,
        totalItems: 50,
        itemsPerPage: 10,
        totalPages: 5,
        currentPage: 3,
      });

      const presenter = new PaginationPresenter(input, StubItemOutput);

      expect(presenter.meta).toEqual({
        itemCount: 5,
        totalItems: 50,
        itemsPerPage: 10,
        totalPages: 5,
        currentPage: 3,
      });
    });

    it('should keep meta reference from the original input', () => {
      const input = makeInput([]);

      const presenter = new PaginationPresenter(input, StubItemOutput);

      expect(presenter.meta).toBe(input.meta);
    });
  });
});
