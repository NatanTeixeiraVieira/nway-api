import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import { FindProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Id } from '@/shared/domain/vos/id.vo';

const idMock = Id.ensure().value;

const makeProduct = (overrides = {}) => ({
  id: idMock,
  name: 'Product Test',
  images: [{ id: 'img-1', imagePath: 'uploads/image.png' }],
  ...overrides,
});

const makeLoggedUser = (overrides = {}) => ({
  id: 'user-1',
  establishmentId: 'estab-1',
  ...overrides,
});

const makeDeps = (
  overrides: {
    loggedUser?: ReturnType<typeof makeLoggedUser> | null;
    product?: ReturnType<typeof makeProduct> | null;
  } = {},
) => {
  const loggedUser =
    'loggedUser' in overrides ? overrides.loggedUser : makeLoggedUser();
  const product = 'product' in overrides ? overrides.product : makeProduct();

  return {
    productQuery: {
      findProductByEstablishmentAndId: jest.fn().mockResolvedValue(product),
    },
    loggedUserService: {
      getLoggedUser: jest.fn().mockReturnValue(loggedUser),
    },
    storageService: {
      getUrl: jest.fn((path: string) => `https://cdn.example.com/${path}`),
    },
  };
};

const makeUseCase = (deps = makeDeps()) =>
  new FindProductByIdUseCase(
    deps.productQuery as any,
    deps.loggedUserService as any,
    deps.storageService as any,
  );

describe('FindProductByIdUseCase unit tests', () => {
  it('should return product with resolved image URLs', async () => {
    const result = await makeUseCase().execute({ id: idMock });

    expect(result.id).toBe(idMock);
    expect(result.images[0].imagePath).toBe(
      'https://cdn.example.com/uploads/image.png',
    );
  });

  it('should throw UnauthorizedError when there is no logged user', async () => {
    const useCase = makeUseCase(makeDeps({ loggedUser: null }));

    await expect(useCase.execute({ id: Id.ensure().value })).rejects.toThrow(
      new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND),
    );
  });

  it('should throw NotFoundError when product does not exist', async () => {
    const useCase = makeUseCase(makeDeps({ product: null }));

    await expect(useCase.execute({ id: Id.ensure().value })).rejects.toThrow(
      new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND),
    );
  });

  it('should query using the logged user establishmentId', async () => {
    const deps = makeDeps({
      loggedUser: makeLoggedUser({ establishmentId: 'estab-42' }),
    });
    await makeUseCase(deps).execute({ id: Id.ensure().value });

    expect(
      deps.productQuery.findProductByEstablishmentAndId,
    ).toHaveBeenCalledWith('estab-42', expect.anything());
  });
});
