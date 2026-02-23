import { Category } from '@/core/product/category/domain/entities/category.aggregate';
import {
  CreateRepository,
  DeleteRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CategoryRepository
  extends
    FindByIdRepository<Category>,
    CreateRepository<Category>,
    UpdateRepository<Category>,
    DeleteRepository<Category> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishment(
    establishmentId: Id,
  ): Promise<Category | null>;
}
