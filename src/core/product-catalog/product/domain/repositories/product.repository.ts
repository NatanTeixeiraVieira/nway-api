import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import {
  FindByIdEstablishmentScopedRepository,
  FindByIdsEstablishmentScopedRepository,
} from '@/shared/domain/repositories/establishment-scoped.repository';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface ProductRepository
  extends
    FindByIdEstablishmentScopedRepository<Product>,
    CreateRepository<Product>,
    UpdateRepository<Product>,
    FindByIdsEstablishmentScopedRepository<Product> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeProductId?: Id,
  ): Promise<boolean>;
}
