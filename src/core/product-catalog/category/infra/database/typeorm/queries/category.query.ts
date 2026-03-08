import {
  CategoryQuery,
  FindCategoriesPaginated,
} from '@/core/product-catalog/category/application/queries/category.query';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CategoryTypeOrmQuery implements CategoryQuery {
  constructor(
    @InjectRepository(CategorySchema)
    private readonly categoryRepository: Repository<CategorySchema>,
  ) {}

  async findCategoriesByEstablishmentIdPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindCategoriesPaginated> {
    const queryBuilder = this.categoryRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.name', 'c.position'])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const categories = await paginate(queryBuilder, pagination);

    return categories;
  }
}
