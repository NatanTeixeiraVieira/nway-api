import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import {
  EstablishmentScopedRepository,
  FindByIdsEstablishmentScopedRepository,
} from '@/shared/domain/repositories/establishment-scoped.repository';
import { BulkUpdateRepository } from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CategoryRepository
  extends
    EstablishmentScopedRepository<Category>,
    FindByIdsEstablishmentScopedRepository<Category>,
    BulkUpdateRepository<Category> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;

  findLastPositionByEstablishment(
    establishmentId: Id,
  ): Promise<Category | null>;

  deleteCategoryProductsByProductId(productId: Id): Promise<void>;
}
