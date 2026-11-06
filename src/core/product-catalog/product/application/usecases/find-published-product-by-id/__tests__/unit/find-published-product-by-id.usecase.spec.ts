import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import {
  FindProductById,
  ProductQuery,
  SearchPublishedProductsItem,
} from '@/core/product-catalog/product/application/queries/product.query';
import { FindPublishedProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-published-product-by-id/find-published-product-by-id.usecase';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { Id } from '@/shared/domain/vos/id.vo';

describe('FindPublishedProductByIdUseCase unit tests', () => {
  let sut: FindPublishedProductByIdUseCase;
  let productQuery: jest.Mocked<ProductQuery>;
  let establishmentQuery: jest.Mocked<EstablishmentQuery>;
  let storageService: jest.Mocked<StorageService>;
  let productReviewQuery: jest.Mocked<ProductReviewQuery>;
  let favoriteQuery: jest.Mocked<FavoriteQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const establishmentId = Id.ensure().value;
  const productId = Id.ensure().value;

  const makeProduct = (
    overrides: Partial<FindProductById> = {},
  ): FindProductById => ({
    id: productId,
    name: 'Produto Principal',
    description: 'Descrição',
    price: 100,
    promotionType: null,
    promotionValue: null,
    promotionShowOriginal: false,
    promotionActive: false,
    promotionStartAt: null,
    promotionEndAt: null,
    active: true,
    canBeReviewed: true,
    images: [],
    categories: [{ id: Id.ensure().value, name: 'Categoria A' }],
    customFields: [],
    ...overrides,
  });

  const makeRelatedItem = (
    overrides: Partial<SearchPublishedProductsItem> = {},
  ): SearchPublishedProductsItem => ({
    id: Id.ensure().value,
    name: 'Produto Relacionado',
    description: null,
    price: 50,
    promotionType: null,
    promotionValue: null,
    promotionShowOriginal: false,
    promotionActive: false,
    promotionStartAt: null,
    promotionEndAt: null,
    mainImagePath: 'products/image.jpg',
    canBeReviewed: true,
    categories: [{ id: Id.ensure().value, name: 'Categoria A' }],
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    productQuery = {
      findProductsByEstablishmentPaginated: jest.fn(),
      findProductByEstablishmentAndId: jest.fn(),
      findProductImageByIds: jest.fn(),
      searchPublishedProducts: jest.fn(),
      findPriceRangeByEstablishmentId: jest.fn(),
      findRelatedProducts: jest.fn(),
    } as unknown as jest.Mocked<ProductQuery>;

    establishmentQuery = {
      cnpjExists: jest.fn(),
      slugExists: jest.fn(),
      findBySlug: jest.fn(),
      findLatLngById: jest.fn(),
      findShowRelatedProductsById: jest.fn(),
      findFontById: jest.fn(),
      findAllFonts: jest.fn(),
      findPersonalizationSettings: jest.fn(),
      findEstablishmentSettings: jest.fn(),
      findWeekdayById: jest.fn(),
      findWeekdays: jest.fn(),
      findAllOpeningHours: jest.fn(),
      searchEstablishments: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentQuery>;

    storageService = {
      getUrl: jest.fn((path: string) => `https://cdn.test/${path}`),
    } as unknown as jest.Mocked<StorageService>;

    productReviewQuery = {
      findByProductPaginated: jest.fn(),
      findRatingSummaries: jest.fn().mockResolvedValue(new Map()),
      isEligibleToReview: jest.fn(),
    } as unknown as jest.Mocked<ProductReviewQuery>;

    favoriteQuery = {
      findFavoritedProductIds: jest.fn().mockResolvedValue(new Set()),
      findFavoritesPaginated: jest.fn(),
      countByCustomerId: jest.fn(),
    } as unknown as jest.Mocked<FavoriteQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn(() => {
        throw new UnauthorizedError('LOGGED_USER_NOT_FOUND');
      }),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new FindPublishedProductByIdUseCase(
      productQuery,
      establishmentQuery,
      storageService,
      productReviewQuery,
      favoriteQuery,
      loggedUserService,
    );
  });

  it('should throw NotFoundError when the product does not exist', async () => {
    productQuery.findProductByEstablishmentAndId.mockResolvedValueOnce(null);

    await expect(sut.execute({ establishmentId, productId })).rejects.toThrow(
      new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND),
    );

    expect(
      establishmentQuery.findShowRelatedProductsById,
    ).not.toHaveBeenCalled();
    expect(productQuery.findRelatedProducts).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the product is inactive', async () => {
    productQuery.findProductByEstablishmentAndId.mockResolvedValueOnce(
      makeProduct({ active: false }),
    );

    await expect(sut.execute({ establishmentId, productId })).rejects.toThrow(
      new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND),
    );
  });

  it('should return relatedProducts empty when show related products is disabled', async () => {
    productQuery.findProductByEstablishmentAndId.mockResolvedValueOnce(
      makeProduct(),
    );
    establishmentQuery.findShowRelatedProductsById.mockResolvedValueOnce(false);

    const result = await sut.execute({ establishmentId, productId });

    expect(result.relatedProducts).toEqual([]);
    expect(productQuery.findRelatedProducts).not.toHaveBeenCalled();
  });

  it('should never include the viewed product itself in relatedProducts', async () => {
    const product = makeProduct();
    productQuery.findProductByEstablishmentAndId.mockResolvedValueOnce(product);
    establishmentQuery.findShowRelatedProductsById.mockResolvedValueOnce(true);
    productQuery.findRelatedProducts.mockResolvedValueOnce([makeRelatedItem()]);

    const result = await sut.execute({ establishmentId, productId });

    expect(productQuery.findRelatedProducts).toHaveBeenCalledWith(
      expect.any(Id),
      expect.objectContaining({ excludeProductId: productId }),
    );
    expect(result.relatedProducts.some((item) => item.id === product.id)).toBe(
      false,
    );
  });
});
