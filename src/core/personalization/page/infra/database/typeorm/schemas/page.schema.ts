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
  UpdateDateColumn,
} from 'typeorm';

@Entity('pages')
@Index('idx_pages__establishment_id', ['_establishment'])
@Index('idx_pages__content_id', ['contentId'])
export class PageSchema extends Schema<PageSchema> {
  @Column({ name: 'title', type: 'varchar', length: 255, nullable: false })
  title: string;

  @Column({ name: 'menu_label', type: 'varchar', length: 100, nullable: false })
  menuLabel: string;

  @Column({ name: 'menu_position', type: 'int', nullable: false })
  menuPosition: number;

  @Column({
    name: 'template_code',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  templateCode: string | null;

  @Column({ name: 'is_active', type: 'boolean', nullable: true, default: true })
  isActive: boolean;

  @Column({ name: 'content_id', type: 'uuid', nullable: false })
  contentId: string;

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
  createdBy: CollaboratorRefSchema;

  @JoinColumn({ name: 'updated_by' })
  @ManyToOne(() => CollaboratorRefSchema)
  updatedBy: CollaboratorRefSchema;

  @JoinColumn({ name: 'deleted_by' })
  @ManyToOne(() => CollaboratorRefSchema, { nullable: true })
  deletedBy: CollaboratorRefSchema | null;

  @JoinColumn({ name: 'establishment_id' })
  @ManyToOne(() => EstablishmentRefSchema)
  private _establishment?: never;
}
