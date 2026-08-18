import { OrderItemCustomFieldAnswerSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item-custom-field-answer.schema';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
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

@Entity('order_items')
@Index('idx_order_items_product_order', ['_product', '_order'])
export class OrderItemSchema extends Schema<OrderItemSchema> {
  @Column({ name: 'order_id', type: 'uuid', nullable: false })
  orderId: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: false })
  productId: string;

  @Column({
    name: 'product_name',
    type: 'varchar',
    length: 250,
    nullable: false,
  })
  productName: string;

  @Column({ name: 'quantity', type: 'int', nullable: false })
  quantity: number;

  @Column({
    name: 'unit_price',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  unitPrice: number;

  @Column({
    name: 'total_value',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  totalValue: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', nullable: true })
  createdAt: Date | null;

  @ManyToOne(() => OrderSchema)
  @JoinColumn({ name: 'order_id' })
  private _order?: never;

  @ManyToOne(() => ProductRefSchema)
  @JoinColumn({ name: 'product_id' })
  private _product?: never;

  @OneToMany(
    () => OrderItemCustomFieldAnswerSchema,
    (answer) => answer.orderItem,
    { cascade: ['insert'] },
  )
  customFieldAnswers: OrderItemCustomFieldAnswerSchema[];
}
