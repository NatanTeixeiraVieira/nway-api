import {
  Category,
  CategoryAudit,
  CategoryProps,
} from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type CategoryOutput = CategoryProps & EntityProps<CategoryAudit>;

export class CategoryOutputMapper extends OutputMapper<
  Category,
  CategoryOutput
> {}
