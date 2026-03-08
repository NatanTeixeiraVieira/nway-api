import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import {
  CategoryOutput,
  CategoryOutputMapper,
} from '@/core/product-catalog/category/application/outputs/category.output';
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
  name: string;
};

export class UpdateCategoryUseCase implements UseCase<Input, CategoryOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly categoryOutputMapper: CategoryOutputMapper,
  ) {}

  async execute(input: Input): Promise<CategoryOutput> {
    const loggedUser = this.getLoggedUser();

    const id = Id.ensure(input.id);

    await this.validateCategoryExists(
      input.name,
      loggedUser.establishmentId,
      id,
    );

    const category = await this.categoryRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!category) {
      throw new NotFoundError(CategoryErrorCodeApp.CATEGORY_NOT_FOUND);
    }

    category.update({ name: input.name, updatedBy: Id.ensure(loggedUser.id) });

    if (category.hasErrors()) {
      throw new EntityValidationError(category.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.categoryRepository.update(category);
    });

    return this.categoryOutputMapper.toOutput(category);
  }

  private getLoggedUser() {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return loggedUser;
  }

  private async validateCategoryExists(
    name: string,
    establishmentId: Id,
    excludeId: Id,
  ) {
    const categoryExists =
      await this.categoryRepository.existsByNameAndEstablishmentId(
        name,
        establishmentId,
        excludeId,
      );

    if (categoryExists) {
      throw new ConflictError(
        CategoryErrorCodeApp.CATEGORY_NAME_ALREADY_EXISTS,
      );
    }
  }
}
