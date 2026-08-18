import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity('product_custom_fields')
@Index('idx_product_custom_fields__product_id', ['product'])
export class ProductCustomFieldsSchema extends Schema<ProductCustomFieldsSchema> {
  @Column({ name: 'label', type: 'varchar', length: 150, nullable: false })
  label: string;

  @Column({ name: 'field_type', type: 'varchar', length: 20, nullable: false })
  fieldType: CustomFieldType;

  @Column({
    name: 'required',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  required: boolean;

  @Column({ name: 'display_order', type: 'int', nullable: false, default: 0 })
  displayOrder: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt: Date | null;

  @ManyToOne(() => ProductSchema)
  @JoinColumn({ name: 'product_id' })
  product: ProductSchema;

  @OneToMany(
    () => ProductCustomFieldOptionsSchema,
    (option) => option.customField,
    { cascade: ['insert', 'update'] },
  )
  options: ProductCustomFieldOptionsSchema[];
}
