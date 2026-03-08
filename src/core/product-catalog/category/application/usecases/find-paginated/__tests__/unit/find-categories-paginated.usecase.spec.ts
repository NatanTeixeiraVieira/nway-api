import {
  CategoryQuery,
  FindCategoriesPaginated,
} from '@/core/product-catalog/category/application/queries/category.query';
import { FindCategoriesPaginatedUseCase } from '@/core/product-catalog/category/application/usecases/find-paginated/find-categories-paginated.usecase';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';

describe('FindCategoriesPaginatedUseCase unit tests', () => {
  let sut: FindCategoriesPaginatedUseCase;
  let categoryQueryMock: jest.Mocked<CategoryQuery>;
  let loggedUserServiceMock: jest.Mocked<LoggedUserService>;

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

  const defaultPagination = { page: 1, limit: 10 };
  const userContext: CollaboratorContext = {
    context: 'collaborator',
    id: crypto.randomUUID(),
    isEnabled: true,
    permissions: [],
    establishmentId: 'est-123' as any,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    categoryQueryMock = {
      findCategoriesByEstablishmentIdPaginated: jest
        .fn()
        .mockResolvedValue(categoriesMock),
    } as unknown as jest.Mocked<CategoryQuery>;

    loggedUserServiceMock = {
      getLoggedUser: jest.fn().mockReturnValue(userContext),
    } as any;

    sut = new FindCategoriesPaginatedUseCase(
      categoryQueryMock,
      loggedUserServiceMock,
    );
  });

  it('should return categories when found', async () => {
    const output = await sut.execute({ pagination: defaultPagination });

    expect(output).toStrictEqual(categoriesMock);
    expect(
      categoryQueryMock.findCategoriesByEstablishmentIdPaginated,
    ).toHaveBeenCalledWith(
      userContext.establishmentId,
      expect.objectContaining({
        ...defaultPagination,
        orderBy: 'position',
        orderDirection: 'ASC',
      }),
    );
    expect(
      categoryQueryMock.findCategoriesByEstablishmentIdPaginated,
    ).toHaveBeenCalledTimes(1);
  });

  it('should return empty when categories are not found', async () => {
    const emptyResult: FindCategoriesPaginated = {
      items: [],
      meta: {
        itemCount: 0,
        totalItems: 0,
        itemsPerPage: 10,
        totalPages: 0,
        currentPage: 1,
      },
    };
    categoryQueryMock.findCategoriesByEstablishmentIdPaginated.mockResolvedValueOnce(
      emptyResult,
    );

    const output = await sut.execute({ pagination: defaultPagination });

    expect(output).toStrictEqual(emptyResult);
    expect(
      categoryQueryMock.findCategoriesByEstablishmentIdPaginated,
    ).toHaveBeenCalledWith(
      userContext.establishmentId,
      expect.objectContaining({
        ...defaultPagination,
        orderBy: 'position',
        orderDirection: 'ASC',
      }),
    );
    expect(
      categoryQueryMock.findCategoriesByEstablishmentIdPaginated,
    ).toHaveBeenCalledTimes(1);
  });

  it('should throw UnauthorizedError when there is no logged user', async () => {
    loggedUserServiceMock.getLoggedUser.mockReturnValueOnce(null as any);

    await expect(
      sut.execute({ pagination: defaultPagination }),
    ).rejects.toThrow(
      new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND),
    );

    expect(
      categoryQueryMock.findCategoriesByEstablishmentIdPaginated,
    ).not.toHaveBeenCalled();
  });
});
