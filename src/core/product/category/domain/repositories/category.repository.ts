import { Category } from '@/core/product/category/domain/entities/category.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CategoryRepository extends CreateRepository<Category> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<Category | null>;

  findLastPositionByEstablishment(
    establishmentId: Id,
  ): Promise<Category | null>;
}
