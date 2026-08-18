import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity('order_item_custom_field_answers')
@Index('idx_order_item_custom_field_answers__order_item_id', ['orderItem'])
export class OrderItemCustomFieldAnswerSchema extends Schema<OrderItemCustomFieldAnswerSchema> {
  @Column({
    name: 'field_label',
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  fieldLabel: string;

  @Column({
    name: 'answer_value',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  answerValue: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', nullable: true })
  createdAt: Date | null;

  @ManyToOne(
    () => OrderItemSchema,
    (orderItem) => orderItem.customFieldAnswers,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItemSchema;
}
