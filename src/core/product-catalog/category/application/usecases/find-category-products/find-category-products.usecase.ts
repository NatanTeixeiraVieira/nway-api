import {
  CategoryQuery,
  FindCategoryProducts,
} from '@/core/product-catalog/category/application/queries/category.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  categoryId: string;
};

export type FindCategoryProductsOutput = FindAllOutput<
  Omit<FindCategoryProducts, 'mainImagePath'> & {
    mainImageUrl: string;
  }
>;

export class FindCategoryProductsUseCase implements UseCase<
  Input,
  FindCategoryProductsOutput
> {
  constructor(
    private readonly categoryQuery: CategoryQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly storageService: StorageService,
  ) {}

  async execute({ categoryId }: Input): Promise<FindCategoryProductsOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const [products, total] =
      await this.categoryQuery.findProductsByEstablishmentIdAndCategoryId(
        loggedUser?.establishmentId,
        Id.ensure(categoryId),
      );

    return FindAllOutputMapper.toOutput(
      products.map(({ mainImagePath, ...rest }) => ({
        ...rest,
        mainImageUrl: this.storageService.getUrl(mainImagePath),
      })),
      total,
    );
  }
}
