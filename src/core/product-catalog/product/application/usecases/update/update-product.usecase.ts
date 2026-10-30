import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import {
  ProductOutput,
  ProductOutputMapper,
} from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { validateProductImageFiles } from '@/core/product-catalog/product/application/services/validate-product-image-files';
import { CustomFieldCommand } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { FileInput } from '@/shared/application/inputs/file';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

export type Input = {
  id: string;
  editSessionId?: string;
  name: string;
  price: number;
  description: string | null;
  active: boolean;
  canBeReviewed: boolean;
  categories: string[];
  images: FileInput[];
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

export class UpdateProductUseCase implements UseCase<Input, ProductOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly productRepository: ProductRepository,
    private readonly productQuery: ProductQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly productOutputMapper: ProductOutputMapper,
    private readonly vinculateProductInCategoryService: VinculateProductInCategoryService,
    private readonly storageService: StorageService,
    private readonly assertEditLockService: AssertEditLockService,
  ) {}

  async execute(input: Input): Promise<ProductOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    await this.assertEditLockService.assertHeld({
      resourceType: EditLockResourceTypes.PRODUCT,
      resourceId: input.id,
      sessionId: input.editSessionId,
    });

    const product = await this.productRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!product) {
      throw new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    validateProductImageFiles(input.images);

    const oldImagePaths = product.images.map(({ path }) => path);

    const uploadedImages = await this.storageService.uploadProductImages(
      input.images.map(({ buffer }) => buffer),
      loggedUser.establishmentId,
    );

    const newImages = uploadedImages.map(({ path }) => ({ path }));

    try {
      product.update({
        name: input.name,
        price: input.price,
        description: input.description,
        active: input.active,
        canBeReviewed: input.canBeReviewed,
        images: newImages,
        promotion: input.promotion,
        customFields: input.customFields,
        updatedBy: Id.ensure(loggedUser.id),
      });

      if (product.hasErrors()) {
        throw new EntityValidationError(product.notification.toJSON());
      }

      await this.uow.do(async () => {
        await this.productRepository.update(product);
        await this.vinculateProductInCategoryService.vinculate({
          productId: product.id,
          categories: input.categories.map((id) => ({ id: Id.ensure(id) })),
        });
      });
    } catch (error) {
      if (newImages.length > 0) {
        await this.storageService
          .deleteProductImages(newImages.map(({ path }) => path))
          .catch(() => {});
      }

      throw error;
    }

    if (oldImagePaths.length > 0) {
      await this.storageService
        .deleteProductImages(oldImagePaths)
        .catch(() => {});
    }

    return this.productOutputMapper.toOutput(product);
  }
}
