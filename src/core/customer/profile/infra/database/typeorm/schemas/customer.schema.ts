import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'customers' })
@Unique('uq_customer__email', ['email'])
export class CustomerSchema extends Schema<CustomerSchema> {
  @Column({ name: 'name', type: 'varchar', length: 150, nullable: false })
  name: string;

  @Column({ name: 'email', type: 'varchar', length: 255, nullable: false })
  email: string;

  @Column({
    name: 'cpf',
    type: 'varchar',
    length: 11,
    nullable: true,
  })
  cpf: string | null;

  @Column({
    name: 'responsible_phone',
    type: 'varchar',
    length: 13,
    nullable: true,
  })
  phoneNumber: string | null;

  @Column({ name: 'active', type: 'boolean', nullable: true, default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'disabled_at', type: 'timestamptz', nullable: true })
  disabledAt: Date | null;
}
