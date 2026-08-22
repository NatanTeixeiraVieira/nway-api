import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import {
  ProductOutput,
  ProductOutputMapper,
} from '@/core/product-catalog/product/application/outputs/product.output';
import { validateProductImageFiles } from '@/core/product-catalog/product/application/services/validate-product-image-files';
import {
  CustomFieldCommand,
  Product,
} from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { FileInput } from '@/shared/application/inputs/file';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

export type Input = {
  name: string;
  price: number;
  description: string | null;
  active: boolean;
  canBeReviewed: boolean;
  categories: string[];
  images: FileInput[] | null;
  promotion: {
    type: PromotionType;
    value: number;
    showOriginal: boolean;
    startAt: Date;
    endAt: Date;
    active: boolean;
  } | null;
  customFields: CustomFieldCommand[];
};

export class CreateProductUseCase implements UseCase<Input, ProductOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly productRepository: ProductRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly productOutputMapper: ProductOutputMapper,
    private readonly vinculateProductInCategoryService: VinculateProductInCategoryService,
    private readonly storageService: StorageService,
  ) {}

  async execute(input: Input): Promise<ProductOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const productExists =
      await this.productRepository.existsByNameAndEstablishmentId(
        input.name,
        loggedUser.establishmentId,
      );

    if (productExists) {
      throw new ConflictError(ProductErrorCodeApp.PRODUCT_ALREADY_EXISTS);
    }

    validateProductImageFiles(input.images);

    const imagePaths = await this.uploadImages(input.images);

    const product = Product.create({
      establishmentId: loggedUser.establishmentId,
      name: input.name,
      price: input.price,
      description: input.description,
      active: input.active,
      canBeReviewed: input.canBeReviewed,
      images: imagePaths,
      promotion: input.promotion,
      customFields: input.customFields,
      createdBy: Id.ensure(loggedUser.id),
    });

    try {
      if (product.hasErrors()) {
        throw new EntityValidationError(product.notification.toJSON());
      }

      await this.uow.do(async () => {
        await this.productRepository.create(product);
        await this.vinculateProductInCategoryService.vinculate({
          productId: product.id,
          categories: input.categories.map((id) => ({ id: Id.ensure(id) })),
        });
      });
    } catch (error) {
      if (imagePaths.length > 0) {
        await this.storageService
          .deleteProductImages(imagePaths.map(({ path }) => path))
          .catch(() => {});
      }

      throw error;
    }

    return this.productOutputMapper.toOutput(product);
  }

  private async uploadImages(
    images: FileInput[] | null,
  ): Promise<{ path: string }[]> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );
    const imagesBuffer = images?.map(({ buffer }) => buffer);

    if (imagesBuffer) {
      const uploadedImages = await this.storageService.uploadProductImages(
        imagesBuffer,
        loggedUser.establishmentId,
      );

      return uploadedImages.map(({ path }) => ({ path }));
    }

    return [];
  }
}
