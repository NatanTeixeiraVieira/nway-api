import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'collaborators' })
export class CollaboratorSchema extends CollaboratorRefSchema<CollaboratorSchema> {
  @Column({ name: 'name', type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ name: 'email', type: 'varchar', length: 255, nullable: false })
  email: string;

  @Column({ name: 'email_verified', type: 'timestamptz', nullable: true })
  emailVerified: Date | null;

  @Column({
    name: 'verify_email_code',
    type: 'varchar',
    length: 6,
    nullable: true,
  })
  verifyEmailCode: string | null;

  @Column({
    name: 'verify_email_code_created_at',
    type: 'timestamptz',
    nullable: true,
  })
  verifyEmailCodeCreatedAt: Date | null;

  @Column({
    name: 'verify_email_code_attempts',
    type: 'int',
    nullable: false,
    default: 0,
  })
  verifyEmailCodeAttempts: number;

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

  @Column({ name: 'active', type: 'boolean', nullable: true, default: true })
  active: boolean;

  @JoinColumn({ name: 'role_id' })
  @ManyToOne(() => RoleSchema, (role) => role.collaborator)
  role: RoleSchema;

  @JoinColumn({ name: 'establishment_id' })
  @ManyToOne(() => EstablishmentSchema)
  establishment: EstablishmentSchema;

  @JoinColumn({ name: 'created_by' })
  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  createdBy: CollaboratorSchema | null;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  updatedBy: CollaboratorSchema | null;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  deletedBy: CollaboratorSchema | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
