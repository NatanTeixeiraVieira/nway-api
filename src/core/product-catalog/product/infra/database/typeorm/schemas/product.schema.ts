import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  UpdateDateColumn,
} from 'typeorm';

@Entity('products')
@Index('idx_products__establishment_id', ['_establishment'])
export class ProductSchema extends Schema<ProductSchema> {
  @Column({ name: 'name', type: 'varchar', length: 250, nullable: false })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @Column({
    name: 'price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => (value ? Number.parseFloat(value) : null),
    },
  })
  price: number;

  @Column({ name: 'active', type: 'boolean' })
  active: boolean;

  @Column({
    name: 'promotion_type',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  promotionType: PromotionType | null;

  @Column({
    name: 'promotion_value',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value: number | null) => value,
      from: (value: string | null) =>
        value != null ? Number.parseFloat(value) : null,
    },
  })
  promotionValue: number | null;

  @Column({ name: 'promotion_show_original', type: 'boolean', nullable: true })
  promotionShowOriginal: boolean;

  @Column({ name: 'promotion_active', type: 'boolean' })
  promotionActive: boolean;

  @Column({ name: 'promotion_start_at', type: 'timestamptz', nullable: true })
  promotionStartAt: Date | null;

  @Column({ name: 'promotion_end_at', type: 'timestamptz', nullable: true })
  promotionEndAt: Date | null;

  @Column({ name: 'can_be_reviewed', type: 'boolean' })
  canBeReviewed: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  createdBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema | null;

  @OneToMany(
    () => ProductImagesSchema,
    (productImage) => productImage.product,
    { cascade: ['insert', 'update'], orphanedRowAction: 'delete' },
  )
  images: ProductImagesSchema[];

  @OneToMany(
    () => CategoryProductsSchema,
    (categoryProduct) => categoryProduct.product,
  )
  categoryProducts?: CategoryProductsSchema[];

  @OneToMany(
    () => ProductCustomFieldsSchema,
    (customField) => customField.product,
    { cascade: ['insert', 'update'] },
  )
  customFields: ProductCustomFieldsSchema[];

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;

  // virtual fields
  imagesQuantity?: number;
  mainImagePath?: string;
  mainImage?: ProductImagesSchema;
}
