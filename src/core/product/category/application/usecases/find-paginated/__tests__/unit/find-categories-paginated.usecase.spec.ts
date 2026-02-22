import {
  CategoryQuery,
  FindCategoriesPaginated,
} from '@/core/product/category/application/queries/category.query';
import { FindCategoriesPaginatedUseCase } from '@/core/product/category/application/usecases/find-paginated/find-categories-paginated.usecase';

describe('FindCategoriesPaginatedUseCase unit tests', () => {
  let sut: FindCategoriesPaginatedUseCase;
  let categoryQueryMock: jest.Mocked<CategoryQuery>;
  const categoriesMock: FindCategoriesPaginated = {
    items: [
      {
        id: crypto.randomUUID(),
        name: 'Test1',
        position: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Test2',
        position: 2,
      },
    ],
    meta: {
      itemCount: 2,
      totalItems: 2,
      itemsPerPage: 10,
      totalPages: 1,
      currentPage: 1,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    categoryQueryMock = {
      findCategoriesPaginated: jest.fn().mockResolvedValue(categoriesMock),
    } as unknown as jest.Mocked<CategoryQuery>;

    sut = new FindCategoriesPaginatedUseCase(categoryQueryMock);
  });

  it('should return categories when found', async () => {
    const output = await sut.execute();

    expect(output).toStrictEqual(categoriesMock);
    expect(categoryQueryMock.findCategoriesPaginated).toHaveBeenCalledWith();
    expect(categoryQueryMock.findCategoriesPaginated).toHaveBeenCalledTimes(1);
  });

  it('should return empty when categories are not found', async () => {
    const mock = {
      items: [],
      meta: {
        itemCount: 0,
        totalItems: 0,
        itemsPerPage: 10,
        totalPages: 0,
        currentPage: 1,
      },
    };
    categoryQueryMock.findCategoriesPaginated.mockResolvedValueOnce(mock);

    const output = await sut.execute();

    expect(output).toStrictEqual(mock);

    expect(categoryQueryMock.findCategoriesPaginated).toHaveBeenCalledWith();
    expect(categoryQueryMock.findCategoriesPaginated).toHaveBeenCalledTimes(1);
  });
});
