import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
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
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('categories')
@Unique('uq_categories__establishment_id_position', [
  'establishmentId',
  'position',
])
@Index('idx_categories__establishment_id', ['_establishment'])
export class CategorySchema extends Schema<CategorySchema> {
  @Column({ name: 'name', type: 'varchar', length: 150, nullable: false })
  name: string;

  @Column({ name: 'position', type: 'int', nullable: true })
  position: number;

  @Column({ name: 'establishment_id', type: 'uuid', nullable: false })
  establishmentId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  createdBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorRefSchema, { nullable: true })
  deletedBy: CollaboratorRefSchema | null;

  @OneToMany(
    () => CategoryProductsSchema,
    (categoryProduct) => categoryProduct.category,
    { cascade: ['insert', 'update'] },
  )
  categoryProducts: CategoryProductsSchema[];

  @ManyToOne(() => EstablishmentRefSchema)
  @JoinColumn({ name: 'establishment_id' })
  private _establishment?: never;
}
