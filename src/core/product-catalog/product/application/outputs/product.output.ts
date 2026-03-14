import {
  Product,
  ProductAudit,
  ProductProps,
} from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type ProductOutput = ProductProps & EntityProps<ProductAudit>;

export class ProductOutputMapper extends OutputMapper<Product, ProductOutput> {}
