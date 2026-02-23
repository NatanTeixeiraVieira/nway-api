import { Category } from '@/core/product/category/domain/entities/category.aggregate';
import {
  BulkUpdateRepository,
  FindByIdsRepository,
  Repository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CategoryRepository
  extends
    Repository<Category>,
    FindByIdsRepository<Category>,
    BulkUpdateRepository<Category> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishment(
    establishmentId: Id,
  ): Promise<Category | null>;
}
