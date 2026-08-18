import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('customer_cart_item_custom_field_answers')
@Index('idx_customer_cart_item_custom_field_answers__cart_item_id', [
  'cartItem',
])
export class CustomerCartItemCustomFieldAnswerSchema extends Schema<CustomerCartItemCustomFieldAnswerSchema> {
  @Column({ name: 'answer_text', type: 'varchar', length: 255, nullable: true })
  answerText: string | null;

  @ManyToOne(() => CustomerCartItemSchema, (cartItem) => cartItem.answers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'cart_item_id' })
  cartItem: CustomerCartItemSchema;

  @ManyToOne(() => ProductCustomFieldsSchema, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'custom_field_id' })
  customField: ProductCustomFieldsSchema;

  @ManyToOne(() => ProductCustomFieldOptionsSchema, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'answer_option_id' })
  answerOption: ProductCustomFieldOptionsSchema | null;
}
