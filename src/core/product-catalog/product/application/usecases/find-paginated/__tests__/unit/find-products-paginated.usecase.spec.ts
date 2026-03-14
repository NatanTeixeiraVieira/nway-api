import {
  FindProductsPaginated,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import { FindProductsPaginatedUseCase } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('FindProductsPaginatedUseCase unit tests', () => {
  let sut: FindProductsPaginatedUseCase;
  let productQueryMock: jest.Mocked<ProductQuery>;
  let loggedUserServiceMock: jest.Mocked<LoggedUserService>;

  const productsMock: FindProductsPaginated = {
    items: [
      {
        id: Id.ensure().value,
        name: 'Product test',
        description: 'Description test',
        imagesQuantity: 4,
        price: 1000,
        promotionType: null,
        promotionValue: null,
        promotionShowOriginal: false,
        promotionActive: false,
        mainImagePath: '/image/test.png',
      },
      {
        id: Id.ensure().value,
        name: 'Product test 2',
        description: 'Description test 2',
        imagesQuantity: 6,
        price: 1400,
        promotionType: 'percent',
        promotionValue: 10,
        promotionShowOriginal: true,
        promotionActive: true,
        mainImagePath: '/image/test2.png',
      },
      {
        id: Id.ensure().value,
        name: 'Product test 2',
        description: 'Description test 3',
        imagesQuantity: 5,
        price: 5000,
        promotionType: 'value',
        promotionValue: 400,
        promotionShowOriginal: true,
        promotionActive: true,
        mainImagePath: '/image/test2.png',
      },
    ],
    meta: {
      itemCount: 3,
      totalItems: 3,
      itemsPerPage: 10,
      totalPages: 1,
      currentPage: 1,
    },
  };

  const defaultPagination = { page: 1, limit: 10 };
  const userContext: CollaboratorContext = {
    context: 'collaborator',
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    establishmentId: 'est-123' as any,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    productQueryMock = {
      findProductsByEstablishmentPaginated: jest
        .fn()
        .mockResolvedValue(productsMock),
    } as unknown as jest.Mocked<ProductQuery>;

    loggedUserServiceMock = {
      getLoggedUser: jest.fn().mockReturnValue(userContext),
    } as any;

    sut = new FindProductsPaginatedUseCase(
      productQueryMock,
      loggedUserServiceMock,
    );
  });

  it('should return products when found', async () => {
    const output = await sut.execute({ pagination: defaultPagination });

    expect(output).toStrictEqual(productsMock);
    expect(
      productQueryMock.findProductsByEstablishmentPaginated,
    ).toHaveBeenCalledWith(
      userContext.establishmentId,
      expect.objectContaining({
        ...defaultPagination,
        orderBy: 'createdAt',
        orderDirection: 'DESC',
      }),
    );
    expect(
      productQueryMock.findProductsByEstablishmentPaginated,
    ).toHaveBeenCalledTimes(1);
  });

  it('should return empty when products are not found', async () => {
    const emptyResult: FindProductsPaginated = {
      items: [],
      meta: {
        itemCount: 0,
        totalItems: 0,
        itemsPerPage: 10,
        totalPages: 0,
        currentPage: 1,
      },
    };
    productQueryMock.findProductsByEstablishmentPaginated.mockResolvedValueOnce(
      emptyResult,
    );

    const output = await sut.execute({ pagination: defaultPagination });

    expect(output).toStrictEqual(emptyResult);
    expect(
      productQueryMock.findProductsByEstablishmentPaginated,
    ).toHaveBeenCalledWith(
      userContext.establishmentId,
      expect.objectContaining({
        ...defaultPagination,
        orderBy: 'createdAt',
        orderDirection: 'DESC',
      }),
    );
    expect(
      productQueryMock.findProductsByEstablishmentPaginated,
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
      productQueryMock.findProductsByEstablishmentPaginated,
    ).not.toHaveBeenCalled();
  });
});
