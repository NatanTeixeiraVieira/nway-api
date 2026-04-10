import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import {
  CategoryOutput,
  CategoryOutputMapper,
} from '@/core/product-catalog/category/application/outputs/category.output';
import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
};

export class CreateCategoryUseCase implements UseCase<Input, CategoryOutput> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly categoryOutputMapper: CategoryOutputMapper,
  ) {}

  async execute(input: Input): Promise<CategoryOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const categoryExists =
      await this.categoryRepository.existsByNameAndEstablishmentId(
        input.name,
        loggedUser.establishmentId,
      );

    if (categoryExists) {
      throw new ConflictError(CategoryErrorCodeApp.CATEGORY_ALREADY_EXISTS);
    }

    const lastCategory =
      await this.categoryRepository.findLastPositionByEstablishment(
        loggedUser.establishmentId,
      );

    const category = Category.create({
      name: input.name,
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      lastPosition: lastCategory?.position ?? null,
    });

    if (category.hasErrors()) {
      throw new EntityValidationError(category.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.categoryRepository.create(category);
    });

    return this.categoryOutputMapper.toOutput(category);
  }
}
