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
  Unique,
} from 'typeorm';

@Entity('customer_favorite_items')
@Unique('idx_customer_favorite_items_customer_product', [
  'customerId',
  'productId',
])
@Index('idx_customer_favorite_items__customer_id', ['_customer'])
export class CustomerFavoriteItemSchema extends Schema<CustomerFavoriteItemSchema> {
  @Column({ name: 'customer_id', type: 'uuid', nullable: false })
  customerId: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: false })
  productId: string;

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
}
