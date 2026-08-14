import { FavoriteErrorCodeApp } from '@/core/customer/favorite/application/error/code/favorite-error-code-app';
import { FavoriteProductQuery } from '@/core/customer/favorite/application/queries/favorite-product.query';
import { ToggleFavoriteUseCase } from '@/core/customer/favorite/application/usecases/toggle/toggle-favorite.usecase';
import { FavoriteItemDataBuilder } from '@/core/customer/favorite/domain/testing/helpers/favorite-item-data-builder';
import { FavoriteItemRepository } from '@/core/customer/favorite/domain/repositories/favorite-item.repository';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ToggleFavoriteUseCase unit tests', () => {
  let sut: ToggleFavoriteUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let favoriteItemRepository: jest.Mocked<FavoriteItemRepository>;
  let favoriteProductQuery: jest.Mocked<FavoriteProductQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const makeCustomer = (): CustomerContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    favoriteItemRepository = {
      create: jest.fn(),
      delete: jest.fn(),
      findByCustomerIdAndProductId: jest.fn(),
    } as unknown as jest.Mocked<FavoriteItemRepository>;

    favoriteProductQuery = {
      findById: jest.fn().mockResolvedValue({
        id: Id.ensure().value,
        active: true,
      }),
    } as unknown as jest.Mocked<FavoriteProductQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new ToggleFavoriteUseCase(
      uow,
      favoriteItemRepository,
      favoriteProductQuery,
      loggedUserService,
    );
  });

  it('should favorite the product when it is not favorited yet', async () => {
    favoriteItemRepository.findByCustomerIdAndProductId.mockResolvedValueOnce(
      null,
    );

    const output = await sut.execute({ productId: Id.ensure().value });

    expect(favoriteItemRepository.create).toHaveBeenCalledTimes(1);
    expect(favoriteItemRepository.delete).not.toHaveBeenCalled();
    expect(output).toEqual({ isFavorited: true });
  });

  it('should unfavorite the product when it is already favorited', async () => {
    const existingFavorite = FavoriteItemDataBuilder();

    favoriteItemRepository.findByCustomerIdAndProductId.mockResolvedValueOnce(
      existingFavorite,
    );

    const output = await sut.execute({ productId: Id.ensure().value });

    expect(favoriteItemRepository.delete).toHaveBeenCalledWith(
      existingFavorite,
    );
    expect(favoriteItemRepository.create).not.toHaveBeenCalled();
    expect(output).toEqual({ isFavorited: false });
  });

  it('should alternate between favorited and unfavorited on consecutive toggles, without duplicating', async () => {
    const productId = Id.ensure().value;
    const existingFavorite = FavoriteItemDataBuilder();

    favoriteItemRepository.findByCustomerIdAndProductId
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existingFavorite);

    const firstToggle = await sut.execute({ productId });
    const secondToggle = await sut.execute({ productId });

    expect(firstToggle).toEqual({ isFavorited: true });
    expect(secondToggle).toEqual({ isFavorited: false });
    expect(favoriteItemRepository.create).toHaveBeenCalledTimes(1);
    expect(favoriteItemRepository.delete).toHaveBeenCalledTimes(1);
    expect(favoriteItemRepository.delete).toHaveBeenCalledWith(
      existingFavorite,
    );
  });

  it('should throw NotFoundError when the product does not exist or is inactive', async () => {
    favoriteProductQuery.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ productId: Id.ensure().value }),
    ).rejects.toThrow(new NotFoundError(FavoriteErrorCodeApp.PRODUCT_NOT_FOUND));

    expect(favoriteItemRepository.create).not.toHaveBeenCalled();
    expect(favoriteItemRepository.delete).not.toHaveBeenCalled();
  });
});
