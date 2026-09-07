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

  @Column({
    name: 'reset_password_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  resetPasswordToken: string | null;

  @Column({
    name: 'reset_password_token_created_at',
    type: 'timestamptz',
    nullable: true,
  })
  resetPasswordTokenCreatedAt: Date | null;

  @Column({ name: 'email_verified', type: 'timestamptz', nullable: true })
  emailVerified: Date | null;

  @Column({
    name: 'verify_email_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  verifyEmailToken: string | null;

  @Column({
    name: 'verify_email_token_created_at',
    type: 'timestamptz',
    nullable: true,
  })
  verifyEmailTokenCreatedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'disabled_at', type: 'timestamptz', nullable: true })
  disabledAt: Date | null;
}
