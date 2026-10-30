import { EditLockErrorCodeApp } from '@/core/establishment/edit-lock/application/error/code/edit-lock-error-code-app';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import { ProductOutputMapper } from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { UpdateProductUseCase } from '@/core/product-catalog/product/application/usecases/update/update-product.usecase';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('UpdateProductUseCase unit tests', () => {
  let sut: UpdateProductUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let productRepository: jest.Mocked<ProductRepository>;
  let productQuery: jest.Mocked<ProductQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let productOutputMapper: { toOutput: jest.Mock };
  let vinculateProductInCategoryService: jest.Mocked<VinculateProductInCategoryService>;
  let storageService: jest.Mocked<StorageService>;
  let assertEditLockService: jest.Mocked<AssertEditLockService>;

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  });

  const baseInput = (
    overrides?: Partial<Parameters<UpdateProductUseCase['execute']>[0]>,
  ) => ({
    id: Id.ensure().value,
    name: 'Product',
    price: 10,
    description: null,
    active: true,
    canBeReviewed: true,
    categories: [],
    images: [],
    promotion: null,
    customFields: [],
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    productRepository = {
      findById: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<ProductRepository>;

    productQuery = {} as unknown as jest.Mocked<ProductQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    productOutputMapper = {
      toOutput: jest.fn((product) => product.toJSON()),
    };

    vinculateProductInCategoryService = {
      vinculate: jest.fn(),
    } as unknown as jest.Mocked<VinculateProductInCategoryService>;

    storageService = {
      uploadProductImages: jest.fn().mockResolvedValue([]),
      deleteProductImages: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<StorageService>;

    assertEditLockService = {
      assertHeld: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<AssertEditLockService>;

    sut = new UpdateProductUseCase(
      uow,
      productRepository,
      productQuery,
      loggedUserService,
      productOutputMapper as unknown as ProductOutputMapper,
      vinculateProductInCategoryService,
      storageService,
      assertEditLockService,
    );
  });

  it('should throw NotFoundError when the product does not belong to the establishment', async () => {
    productRepository.findById.mockResolvedValueOnce(null);

    await expect(sut.execute(baseInput())).rejects.toThrow(
      new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND),
    );

    expect(storageService.uploadProductImages).not.toHaveBeenCalled();
  });

  it('should refuse the save before uploading anything when this tab does not hold the edit lock', async () => {
    assertEditLockService.assertHeld.mockRejectedValueOnce(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );

    await expect(
      sut.execute(
        baseInput({
          images: [{ buffer: Buffer.from('a'), extension: '.png' } as never],
        }),
      ),
    ).rejects.toThrow(
      new ConflictError(EditLockErrorCodeApp.EDIT_LOCK_NOT_HELD),
    );

    expect(storageService.uploadProductImages).not.toHaveBeenCalled();
    expect(productRepository.update).not.toHaveBeenCalled();
  });

  it('should delete every currently stored image and replace them with the newly uploaded ones', async () => {
    const existingImages = [
      new ProductImage({ path: '/uploads/products/old-1.png', position: 1 }),
      new ProductImage({ path: '/uploads/products/old-2.png', position: 2 }),
    ];
    const product = ProductDataBuilder({ images: existingImages });
    productRepository.findById.mockResolvedValueOnce(product);

    storageService.uploadProductImages.mockResolvedValueOnce([
      { path: '/uploads/products/new-1.png' },
      { path: '/uploads/products/new-2.png' },
    ] as never);

    await sut.execute(
      baseInput({
        images: [
          { buffer: Buffer.from('a'), extension: '.png' } as never,
          { buffer: Buffer.from('b'), extension: '.png' } as never,
        ],
      }),
    );

    expect(storageService.deleteProductImages).toHaveBeenCalledWith([
      '/uploads/products/old-1.png',
      '/uploads/products/old-2.png',
    ]);
    expect(
      product.images.map((i) => ({ path: i.path, position: i.position })),
    ).toEqual([
      { path: '/uploads/products/new-1.png', position: 1 },
      { path: '/uploads/products/new-2.png', position: 2 },
    ]);
  });

  it('should wipe the product gallery when the update carries no new images', async () => {
    const existingImages = [
      new ProductImage({ path: '/uploads/products/old-1.png', position: 1 }),
    ];
    const product = ProductDataBuilder({ images: existingImages });
    productRepository.findById.mockResolvedValueOnce(product);

    await sut.execute(baseInput({ images: [] }));

    expect(storageService.deleteProductImages).toHaveBeenCalledWith([
      '/uploads/products/old-1.png',
    ]);
    expect(product.images).toEqual([]);
  });

  it('should not call deleteProductImages when the product had no previous images', async () => {
    const product = ProductDataBuilder({ images: [] });
    productRepository.findById.mockResolvedValueOnce(product);

    await sut.execute(baseInput({ images: [] }));

    expect(storageService.deleteProductImages).not.toHaveBeenCalled();
  });

  it('should roll back the newly uploaded images and keep the old ones when the transaction fails', async () => {
    const existingImages = [
      new ProductImage({ path: '/uploads/products/old-1.png', position: 1 }),
    ];
    const product = ProductDataBuilder({ images: existingImages });
    productRepository.findById.mockResolvedValueOnce(product);

    storageService.uploadProductImages.mockResolvedValueOnce([
      { path: '/uploads/products/new-1.png' },
    ] as never);

    uow.do.mockRejectedValueOnce(new Error('transaction failed'));

    await expect(
      sut.execute(
        baseInput({
          images: [{ buffer: Buffer.from('a'), extension: '.png' } as never],
        }),
      ),
    ).rejects.toThrow('transaction failed');

    expect(storageService.deleteProductImages).toHaveBeenCalledTimes(1);
    expect(storageService.deleteProductImages).toHaveBeenCalledWith([
      '/uploads/products/new-1.png',
    ]);
  });
});
