import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('product_custom_field_options')
@Index('idx_product_custom_field_options__custom_field_id', ['customField'])
export class ProductCustomFieldOptionsSchema extends Schema<ProductCustomFieldOptionsSchema> {
  @Column({ name: 'label', type: 'varchar', length: 100, nullable: false })
  label: string;

  @Column({ name: 'display_order', type: 'int', nullable: false, default: 0 })
  displayOrder: number;

  @ManyToOne(() => ProductCustomFieldsSchema, (field) => field.options, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'custom_field_id' })
  customField: ProductCustomFieldsSchema;
}
