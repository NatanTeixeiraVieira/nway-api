import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { CustomerRefSchema } from '@/shared/infra/database/typeorm/schemas/customer-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';

@Entity('product_reviews')
@Index('idx_product_reviews__product_id', ['productId'])
export class ProductReviewSchema extends Schema<ProductReviewSchema> {
  @Column({ name: 'customer_id', type: 'uuid', nullable: false })
  customerId: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: false })
  productId: string;

  @Column({ name: 'rating', type: 'int', nullable: false })
  rating: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => CustomerRefSchema)
  @JoinColumn({ name: 'customer_id' })
  private _customer?: never;

  @ManyToOne(() => ProductSchema)
  @JoinColumn({ name: 'product_id' })
  private _product?: never;
}
