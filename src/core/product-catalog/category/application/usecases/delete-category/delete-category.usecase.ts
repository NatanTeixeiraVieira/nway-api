import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

export class DeleteCategoryUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const category = await this.categoryRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!category) {
      throw new NotFoundError(CategoryErrorCodeApp.CATEGORY_NOT_FOUND);
    }

    // Same protection DeleteRoleUseCase gives a role that still has
    // collaborators: deleting the category would leave its products linked to
    // a row that no longer exists for the catalogue.
    if (category.products.length > 0) {
      throw new ConflictError(CategoryErrorCodeApp.CATEGORY_HAS_PRODUCTS);
    }

    category.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (category.hasErrors()) {
      throw new EntityValidationError(category.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.categoryRepository.delete(category);
    });
  }
}
