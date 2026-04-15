import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('roles_functionalities')
@Unique('uq_roles_functionalities__functionality_id_role_id', [
  'functionality',
  'role',
])
@Index('idx_roles_functionalities__functionality_id', ['functionality'])
@Index('idx_roles_functionalities__role_id', ['role'])
export class RoleFunctionalitySchema extends Schema<RoleFunctionalitySchema> {
  @JoinColumn({ name: 'functionality_id' })
  @ManyToOne(() => FunctionalitySchema)
  functionality: FunctionalitySchema;

  @JoinColumn({ name: 'role_id' })
  @ManyToOne(() => RoleSchema, (role) => role.rolesFunctionalities)
  role: RoleSchema;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
