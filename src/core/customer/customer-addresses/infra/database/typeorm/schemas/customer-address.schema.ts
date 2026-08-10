import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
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

@Entity('customer_addresses')
@Index('idx_customer_addresses__customer_id', ['customerId'])
export class CustomerAddressSchema extends Schema<CustomerAddressSchema> {
  @Column({ name: 'customer_id', type: 'uuid', nullable: false })
  customerId: string;

  @Column({ name: 'name', type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ name: 'postal_code', type: 'varchar', length: 8, nullable: false })
  postalCode: string;

  @Column({ name: 'street', type: 'varchar', length: 255, nullable: false })
  street: string;

  @Column({
    name: 'street_number',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  streetNumber: string | null;

  @Column({
    name: 'complement',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  complement: string | null;

  @Column({
    name: 'neighborhood',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  neighborhood: string | null;

  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => CitySchema, { nullable: false })
  @JoinColumn({ name: 'city_id' })
  city: CitySchema;
}
