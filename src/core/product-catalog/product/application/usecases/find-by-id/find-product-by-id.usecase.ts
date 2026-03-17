import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import {
  FindProductById,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export type FindProductByIdOutput = FindProductById;

export class FindProductByIdUseCase implements UseCase<
  Input,
  FindProductByIdOutput
> {
  constructor(
    private readonly productQuery: ProductQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly storageService: StorageService,
  ) {}

  async execute({ id }: Input): Promise<FindProductByIdOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const product = await this.productQuery.findProductByEstablishmentAndId(
      loggedUser.establishmentId,
      Id.ensure(id),
    );

    if (!product) {
      throw new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    return this.toOutput(product);
  }

  private toOutput(product: FindProductById): FindProductByIdOutput {
    return {
      ...product,
      images: product.images.map(({ imagePath, ...rest }) => ({
        ...rest,
        imagePath: this.storageService.getUrl(imagePath),
      })),
    };
  }
}
