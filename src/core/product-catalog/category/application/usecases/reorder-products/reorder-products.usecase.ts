import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  categoryId: string;
  products: {
    id: string;
    position: number;
  }[];
};

export class ReorderCategoryProductsUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const category = await this.categoryRepository.findById(
      Id.ensure(input.categoryId),
      loggedUser.establishmentId,
    );

    if (!category) {
      throw new NotFoundError(CategoryErrorCodeApp.CATEGORY_NOT_FOUND);
    }

    category.reorderProducts({
      items: input.products.map((p) => ({
        productId: Id.ensure(p.id),
        position: p.position,
      })),
      updatedBy: Id.ensure(loggedUser.id),
    });

    await this.uow.do(async () => {
      await this.categoryRepository.update(category);
    });
  }
}
