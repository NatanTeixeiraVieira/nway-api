import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { Id } from '@/shared/domain/vos/id.vo';

type Params = {
  productId: Id;
  categories: {
    id: Id;
  }[];
};

export class VinculateProductInCategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async vinculate(params: Params): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const categories = await this.categoryRepository.findByIds(
      params.categories.map(({ id }) => id),
      loggedUser.establishmentId,
    );

    if (categories.length < params.categories.length) {
      const ids = new Set(categories.map((item) => item.id.value));

      const categoriesNotFound = params.categories
        .filter(({ id }) => !ids.has(id.value))
        .map(({ id }) => id.value);

      throw new NotFoundError(
        `The following categories were not found: ${categoriesNotFound.join(', ')}`,
      );
    }

    categories.forEach((category) => {
      const position = params.categories.find(({ id }) =>
        id.equals(category.id),
      );

      if (!position) {
        throw new InternalServerError(
          `Position in category ID ${category.position} was not found`,
        );
      }

      category.vinculateProductInCategory({
        productId: params.productId,
        position: category.products.length + 1,
      });
    });

    await this.categoryRepository.deleteCategoryProductsByProductId(
      params.productId,
    );
    await this.categoryRepository.bulkUpdate(categories);
  }
}
