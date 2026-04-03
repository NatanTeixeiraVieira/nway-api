import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import {
  ProductOutput,
  ProductOutputMapper,
} from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { FileInput } from '@/shared/application/inputs/file';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

export type Input = {
  id: string;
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
  ) {}

  async execute(input: Input): Promise<ProductOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const product = await this.productRepository.findById(
      Id.ensure(input.id),
      loggedUser.establishmentId,
    );

    if (!product) {
      throw new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    const uploadedImages = await this.handleImages(
      input.images,
      product.images,
      loggedUser.establishmentId,
    );

    product.update({
      name: input.name,
      price: input.price,
      description: input.description,
      active: input.active,
      canBeReviewed: input.canBeReviewed,
      images: uploadedImages,
      promotion: input.promotion,
      updatedBy: Id.ensure(loggedUser.id),
    });

    await this.uow.do(async () => {
      await this.productRepository.update(product);
      await this.vinculateProductInCategoryService.vinculate({
        productId: product.id,
        categories: input.categories.map((id) => ({ id: Id.ensure(id) })),
      });
    });

    return this.productOutputMapper.toOutput(product);
  }

  private async handleImages(
    imagesToUpload: FileInput[],
    imagesToDelete: ProductImage[],
    establishmentId: Id,
  ): Promise<{ path: string; position: number }[]> {
    const pathsToDelete = imagesToDelete.map(({ path }) => path);

    const uploadedImages = await this.storageService.uploadProductImages(
      imagesToUpload.map(({ buffer }) => buffer),
      establishmentId,
    );

    if (pathsToDelete.length > 0) {
      await this.storageService.deleteProductImages(pathsToDelete);
    }

    if (!imagesToUpload.length) return [];

    return uploadedImages.map(({ path }, index) => ({
      path,
      position: index,
    }));
  }
}
