import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import { ProductOutputMapper } from '@/core/product-catalog/product/application/outputs/product.output';
import {
  CreateProductUseCase,
  Input,
} from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { FileInput } from '@/shared/application/inputs/file';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreateProductUseCase unit tests', () => {
  let sut: CreateProductUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let productRepository: jest.Mocked<ProductRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let productOutputMapper: jest.Mocked<ProductOutputMapper>;
  let vinculateProductInCategoryService: jest.Mocked<VinculateProductInCategoryService>;
  let storageService: jest.Mocked<StorageService>;
  let productMock: Product;
  let input: Input;

  beforeEach(() => {
    productMock = ProductDataBuilder();
    input = {
      name: 'Test Product',
      price: 100,
      description: 'Test description',
      active: true,
      canBeReviewed: true,
      categories: [Id.ensure().value, Id.ensure().value],
      images: [
        { buffer: Buffer.from('image1'), filename: 'image1.jpg' } as FileInput,
        { buffer: Buffer.from('image2'), filename: 'image2.jpg' } as FileInput,
      ],
      promotion: {
        type: 'percent' as PromotionType,
        value: 10,
        showOriginal: true,
        startAt: new Date(),
        endAt: new Date(Date.now() + 86400000), // 1 day later
        active: true,
      },
    };

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      addRootEntities: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    productRepository = {
      create: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<ProductRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    productOutputMapper = {
      toOutput: jest.fn(),
    } as unknown as jest.Mocked<ProductOutputMapper>;

    vinculateProductInCategoryService = {
      vinculate: jest.fn(),
    } as unknown as jest.Mocked<VinculateProductInCategoryService>;

    storageService = {
      uploadProductImages: jest
        .fn()
        .mockResolvedValue([
          { path: '/uploads/products/path1.jpg' },
          { path: '/uploads/products/path2.png' },
        ]),
    } as unknown as jest.Mocked<StorageService>;

    sut = new CreateProductUseCase(
      uow,
      productRepository,
      loggedUserService,
      productOutputMapper,
      vinculateProductInCategoryService,
      storageService,
    );
  });

  it('should create a product successfully', async () => {
    const loggedUser = {
      context: 'collaborator' as const,
      id: '550e8400-e29b-41d4-a716-446655440000', // valid UUID
      establishmentId: new Id(),
      isEnabled: true,
      permissions: [],
    };
    loggedUserService.getLoggedUser.mockReturnValue(loggedUser);

    const expectedOutput = {
      id: expect.any(Id),
      name: input.name,
      price: input.price,
      description: input.description,
      active: input.active,
      canBeReviewed: input.canBeReviewed,
      images: expect.any(Array),
      promotion: expect.any(Object),
      establishmentId: loggedUser.establishmentId,
      audit: expect.any(Object),
    };
    productOutputMapper.toOutput.mockReturnValue(expectedOutput);

    const output = await sut.execute(input);

    expect(output).toStrictEqual(expectedOutput);

    expect(loggedUserService.getLoggedUser).toHaveBeenCalledTimes(2); // once in execute, once in uploadImages
    expect(loggedUserService.getLoggedUser).toHaveBeenCalledWith(
      Contexts.COLLABORATOR,
    );

    expect(
      productRepository.existsByNameAndEstablishmentId,
    ).toHaveBeenCalledTimes(1);
    expect(
      productRepository.existsByNameAndEstablishmentId,
    ).toHaveBeenCalledWith(input.name, loggedUser.establishmentId);

    expect(storageService.uploadProductImages).toHaveBeenCalledTimes(1);
    expect(storageService.uploadProductImages).toHaveBeenCalledWith(
      input.images!.map(({ buffer }) => buffer),
      loggedUser.establishmentId,
    );

    expect(uow.do).toHaveBeenCalledTimes(1);
    expect(uow.do).toHaveBeenCalledWith(expect.any(Function));

    expect(productRepository.create).toHaveBeenCalledTimes(1);
    expect(productRepository.create).toHaveBeenCalledWith(expect.any(Product));

    expect(vinculateProductInCategoryService.vinculate).toHaveBeenCalledTimes(
      1,
    );
    expect(vinculateProductInCategoryService.vinculate).toHaveBeenCalledWith({
      productId: expect.any(Id),
      categories: input.categories.map((id) => ({ id: Id.ensure(id) })),
    });

    expect(productOutputMapper.toOutput).toHaveBeenCalledTimes(1);
    expect(productOutputMapper.toOutput).toHaveBeenCalledWith(
      expect.any(Product),
    );
  });

  it('should throw UnauthorizedError when no logged user', async () => {
    loggedUserService.getLoggedUser.mockReturnValue(undefined as any);

    await expect(sut.execute(input)).rejects.toThrow(
      new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND),
    );

    expect(loggedUserService.getLoggedUser).toHaveBeenCalledTimes(1);
    expect(loggedUserService.getLoggedUser).toHaveBeenCalledWith(
      Contexts.COLLABORATOR,
    );
  });

  it('should throw ConflictError when product already exists', async () => {
    const loggedUser = {
      context: 'collaborator' as const,
      id: 'user-id',
      establishmentId: new Id(),
      isEnabled: true,
      permissions: [],
    };
    loggedUserService.getLoggedUser.mockReturnValue(loggedUser);
    productRepository.existsByNameAndEstablishmentId.mockResolvedValue(true);

    await expect(sut.execute(input)).rejects.toThrow(
      new ConflictError(ProductErrorCodeApp.PRODUCT_ALREADY_EXISTS),
    );

    expect(loggedUserService.getLoggedUser).toHaveBeenCalledTimes(1);
    expect(
      productRepository.existsByNameAndEstablishmentId,
    ).toHaveBeenCalledTimes(1);
  });

  it('should create product without images', async () => {
    const loggedUser = {
      context: 'collaborator' as const,
      id: Id.ensure().value,
      establishmentId: Id.ensure(),
      isEnabled: true,
      permissions: [],
    };
    loggedUserService.getLoggedUser.mockReturnValue(loggedUser);
    const inputWithoutImages = { ...input, images: null };

    const expectedOutput = {
      id: expect.any(Id),
      name: inputWithoutImages.name,
      price: inputWithoutImages.price,
      description: inputWithoutImages.description,
      active: inputWithoutImages.active,
      canBeReviewed: inputWithoutImages.canBeReviewed,
      images: [],
      promotion: expect.any(Object),
      establishmentId: loggedUser.establishmentId,
      audit: expect.any(Object),
    };
    productOutputMapper.toOutput.mockReturnValue(expectedOutput);

    const output = await sut.execute(inputWithoutImages);

    expect(output).toStrictEqual(expectedOutput);

    expect(storageService.uploadProductImages).not.toHaveBeenCalled();
  });

  it('should create product without promotion', async () => {
    const loggedUser = {
      context: 'collaborator' as const,
      id: Id.ensure().value,
      establishmentId: new Id(),
      isEnabled: true,
      permissions: [],
    };
    loggedUserService.getLoggedUser.mockReturnValue(loggedUser);
    const inputWithoutPromotion = { ...input, promotion: null };

    const expectedOutput = {
      id: expect.any(String),
      name: inputWithoutPromotion.name,
      price: inputWithoutPromotion.price,
      description: inputWithoutPromotion.description,
      active: inputWithoutPromotion.active,
      canBeReviewed: inputWithoutPromotion.canBeReviewed,
      images: expect.any(Array),
      promotion: null,
      establishmentId: loggedUser.establishmentId,
      audit: expect.any(Object),
    };
    productOutputMapper.toOutput.mockReturnValue(expectedOutput);

    const output = await sut.execute(inputWithoutPromotion);

    expect(output).toStrictEqual(expectedOutput);
  });
});
