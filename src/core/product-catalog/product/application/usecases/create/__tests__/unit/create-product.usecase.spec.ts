import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { CreateProductUseCase } from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { ProductOutputMapper } from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreateProductUseCase unit tests', () => {
  let sut: CreateProductUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let productRepository: jest.Mocked<ProductRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let productOutputMapper: { toOutput: jest.Mock };
  let vinculateProductInCategoryService: jest.Mocked<VinculateProductInCategoryService>;
  let storageService: jest.Mocked<StorageService>;

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  });

  const baseInput = (
    overrides?: Partial<Parameters<CreateProductUseCase['execute']>[0]>,
  ) => ({
    name: 'Product',
    price: 10,
    description: null,
    active: true,
    canBeReviewed: true,
    categories: [],
    images: null,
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
      existsByNameAndEstablishmentId: jest.fn().mockResolvedValue(false),
      create: jest.fn(),
    } as unknown as jest.Mocked<ProductRepository>;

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

    sut = new CreateProductUseCase(
      uow,
      productRepository,
      loggedUserService,
      productOutputMapper as unknown as ProductOutputMapper,
      vinculateProductInCategoryService,
      storageService,
    );
  });

  it('should roll back the uploaded images when the transaction fails', async () => {
    storageService.uploadProductImages.mockResolvedValueOnce([
      { path: '/uploads/products/new-1.png' },
      { path: '/uploads/products/new-2.png' },
    ] as never);

    uow.do.mockRejectedValueOnce(new Error('transaction failed'));

    await expect(
      sut.execute(
        baseInput({
          images: [
            { buffer: Buffer.from('a'), extension: '.png' } as never,
            { buffer: Buffer.from('b'), extension: '.png' } as never,
          ],
        }),
      ),
    ).rejects.toThrow('transaction failed');

    expect(storageService.deleteProductImages).toHaveBeenCalledTimes(1);
    expect(storageService.deleteProductImages).toHaveBeenCalledWith([
      '/uploads/products/new-1.png',
      '/uploads/products/new-2.png',
    ]);
  });

  it('should not attempt to delete images when the transaction fails and no images were uploaded', async () => {
    uow.do.mockRejectedValueOnce(new Error('transaction failed'));

    await expect(sut.execute(baseInput({ images: null }))).rejects.toThrow(
      'transaction failed',
    );

    expect(storageService.deleteProductImages).not.toHaveBeenCalled();
  });
});
