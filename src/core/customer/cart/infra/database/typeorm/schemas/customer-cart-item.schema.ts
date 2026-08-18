import { CustomerCartItemCustomFieldAnswerSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item-custom-field-answer.schema';
import { CustomerRefSchema } from '@/shared/infra/database/typeorm/schemas/customer-ref.schema';
import { ProductRefSchema } from '@/shared/infra/database/typeorm/schemas/product-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity('customer_cart_items')
@Index('idx_customer_cart_items__customer_id', ['_customer'])
export class CustomerCartItemSchema extends Schema<CustomerCartItemSchema> {
  @Column({ name: 'customer_id', type: 'uuid', nullable: false })
  customerId: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: false })
  productId: string;

  @Column({ name: 'quantity', type: 'int', nullable: false })
  quantity: number;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    nullable: true,
  })
  createdAt: Date | null;

  @ManyToOne(() => CustomerRefSchema)
  @JoinColumn({ name: 'customer_id' })
  private _customer?: never;

  @ManyToOne(() => ProductRefSchema)
  @JoinColumn({ name: 'product_id' })
  private _product?: never;

  @OneToMany(
    () => CustomerCartItemCustomFieldAnswerSchema,
    (answer) => answer.cartItem,
    { cascade: ['insert', 'update'] },
  )
  answers: CustomerCartItemCustomFieldAnswerSchema[];
}
