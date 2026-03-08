import { FindCategoriesPaginated } from '@/core/product-catalog/category/application/queries/category.query';
import { FindCategoriesPaginatedPresenter } from '@/core/product-catalog/category/infra/presenters/find-categories-paginated.presenter';

describe('FindCategoriesPaginatedPresenter unit tests', () => {
  it('should create a presenter with all properties from output', () => {
    const output: FindCategoriesPaginated = {
      items: [
        {
          id: crypto.randomUUID(),
          name: 'Test name',
          position: 1,
        },
      ],
      meta: {
        itemCount: 1,
        totalItems: 5,
        itemsPerPage: 10,
        totalPages: 1,
        currentPage: 1,
      },
    };

    const presenter = new FindCategoriesPaginatedPresenter(output);

    expect(presenter).toEqual(output);
  });

  it('should map only correct properties', () => {
    const item = {
      id: crypto.randomUUID(),
      name: 'Test name',
      position: 1,
      extra: 'some extra',
    } as any;

    const output: FindCategoriesPaginated = {
      items: [item],
      meta: {
        itemCount: 1,
        totalItems: 5,
        itemsPerPage: 10,
        totalPages: 1,
        currentPage: 1,
      },
    };

    const presenter = new FindCategoriesPaginatedPresenter(output);

    const { extra, ...rest } = item;
    expect(presenter).toEqual({ ...output, items: [rest] });
  });
});
