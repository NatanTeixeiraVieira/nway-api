import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
} from 'typeorm';

@Entity('category_products')
@Unique('uq_category_products__product_id_category_id', ['product', 'category'])
@Index('idx_category_products__product_id', ['product'])
@Index('idx_category_products__category_id', ['category'])
export class CategoryProductsSchema extends Schema<CategoryProductsSchema> {
  @ManyToOne(() => ProductSchema, (product) => product.images)
  @JoinColumn({ name: 'product_id' })
  product: ProductSchema;

  @ManyToOne(() => CategorySchema, (category) => category.categoryProducts)
  @JoinColumn({ name: 'category_id' })
  category: CategorySchema;

  @Column({ name: 'position', type: 'int', nullable: true })
  position: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  createdBy: CollaboratorRefSchema | null;
}
