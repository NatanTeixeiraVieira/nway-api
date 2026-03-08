import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryService } from '@/core/product-catalog/category/domain/services/category.service';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  position: number;
}[];

export class ReorderCategoryUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly categoryRepository: CategoryRepository,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    const ids = input.map(({ id }) => Id.ensure(id));

    const categories = await this.categoryRepository.findByIds(
      ids,
      loggedUser.establishmentId,
    );

    const reorderedCategories = CategoryService.reorder({
      items: categories.map((category) => ({
        category,
        position:
          input.find(({ id }) => id === category.id.value)?.position ?? 0,
      })),
      updatedBy: Id.ensure(loggedUser.id),
    });

    await this.uow.do(async () => {
      await this.categoryRepository.bulkUpdate(reorderedCategories);
    });
  }
}
