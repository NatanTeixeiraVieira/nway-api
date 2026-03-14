import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('product_images')
@Unique('uq_product_images__product_id_position', ['product', 'position'])
@Index('idx_product_images__product_id', ['product'])
export class ProductImagesSchema extends Schema<ProductImagesSchema> {
  @Column({ name: 'image_path', type: 'varchar', length: 255, nullable: false })
  imagePath: string;

  @ManyToOne(() => ProductSchema)
  @JoinColumn({ name: 'product_id' })
  product: ProductSchema;

  @Column({ name: 'position', type: 'int', nullable: true })
  position: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt: Date | null;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  createdBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  deletedBy: CollaboratorRefSchema | null;
}
