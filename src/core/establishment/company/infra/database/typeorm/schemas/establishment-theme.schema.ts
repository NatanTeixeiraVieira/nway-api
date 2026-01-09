import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';

@Entity('establishment_themes')
@Index('idx_establishment_themes__font_id_establishment_id_updated_by', [
  'font',
  'establishment',
  'updatedBy',
])
export class EstablishmentThemeSchema extends Schema<EstablishmentThemeSchema> {
  @Column({
    name: 'primary_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  primaryColor: string;

  @Column({
    name: 'secondary_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  secondaryColor: string;

  @Column({
    name: 'accent_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  accentColor: string;

  @Column({
    name: 'background_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  backgroundColor: string;

  @Column({
    name: 'surface_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  surfaceColor: string;

  @Column({
    name: 'text_primary_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  textPrimaryColor: string;

  @Column({
    name: 'text_secondary_color',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  textSecondaryColor: string;

  @Column({
    name: 'base_font_size',
    type: 'integer',
    nullable: false,
  })
  baseFontSize: number;

  @ManyToOne(() => FontSchema, { nullable: false })
  @JoinColumn({ name: 'font_id' })
  font: FontSchema;

  @Column({
    name: 'created_at',
    type: 'timestamptz',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date | null;

  @Column({
    name: 'updated_at',
    type: 'timestamptz',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date | null;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy: string | null;

  @OneToOne(() => EstablishmentSchema, (establishment) => establishment.theme, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'establishment_id' })
  establishment: EstablishmentSchema;

  @ManyToOne(() => CollaboratorRefSchema)
  @JoinColumn({ name: 'updated_by' })
  private _updatedBy?: never;
}
