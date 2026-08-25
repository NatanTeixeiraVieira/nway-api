import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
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
  UpdateDateColumn,
} from 'typeorm';

@Entity('roles')
@Index('idx_role__establishment_id', ['establishment'])
export class RoleSchema extends Schema<RoleSchema> {
  @Column({ name: 'name', type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @JoinColumn({ name: 'establishment_id' })
  @ManyToOne(() => EstablishmentSchema)
  establishment: EstablishmentSchema | null;

  @OneToMany(() => CollaboratorSchema, (collaborator) => collaborator.role)
  collaborator: CollaboratorSchema[];

  collaboratorsCount?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  createdBy: CollaboratorSchema | null;

  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updatedBy: CollaboratorSchema | null;

  @ManyToOne(() => CollaboratorSchema, { nullable: true })
  @JoinColumn({ name: 'deleted_by' })
  deletedBy: CollaboratorSchema | null;

  @OneToMany(
    () => RoleFunctionalitySchema,
    (rolesFunctionalities) => rolesFunctionalities.role,
    { cascade: ['insert', 'update'] },
  )
  rolesFunctionalities?: RoleFunctionalitySchema[];
}
