import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';

@Entity('establishments')
@Index('idx_establishments__city_id_plan_id', ['city', 'plan'])
export class EstablishmentSchema extends Schema<EstablishmentSchema> {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  name: string;

  @Column({
    name: 'responsible_name',
    type: 'varchar',
    length: 80,
    nullable: false,
  })
  responsibleName: string;

  @Column({
    name: 'responsible_cpf',
    type: 'varchar',
    length: 11,
    nullable: false,
  })
  responsibleCpf: string;

  @Column({
    name: 'responsible_phone_number',
    type: 'varchar',
    length: 13,
    nullable: false,
  })
  responsiblePhoneNumber: string;

  @Column({
    name: 'postal_code',
    type: 'varchar',
    length: 8,
    nullable: false,
  })
  postalCode: string;

  @Column({
    name: 'neighborhood',
    type: 'varchar',
    length: 80,
    nullable: false,
  })
  neighborhood: string;

  @Column({
    name: 'street',
    type: 'varchar',
    length: 120,
    nullable: false,
  })
  street: string;

  @Column({
    name: 'street_number',
    type: 'varchar',
    length: 10,
    nullable: false,
  })
  streetNumber: string;

  @Column({
    name: 'longitude',
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  longitude: number;

  @Column({
    name: 'latitude',
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  latitude: number;

  @Column({
    name: 'cnpj',
    type: 'varchar',
    length: 14,
    nullable: false,
    unique: true,
  })
  cnpj: string;

  @Column({
    name: 'corporate_reason',
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  corporateReason: string;

  @Column({
    name: 'establishment_phone_number',
    type: 'varchar',
    length: 13,
    nullable: false,
  })
  establishmentPhoneNumber: string;

  @Column({
    name: 'slug',
    type: 'varchar',
    length: 150,
    nullable: false,
    unique: true,
  })
  slug: string;

  @Column({
    name: 'payer_name',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  payerName: string | null;

  @Column({
    name: 'payer_document',
    type: 'varchar',
    length: 14,
    nullable: true,
  })
  payerDocument: string | null;

  @Column({
    name: 'payer_document_type',
    type: 'varchar',
    length: 4,
    nullable: true,
  })
  payerDocumentType: string | null;

  @Column({
    name: 'payer_email',
    type: 'varchar',
    length: 254,
    nullable: true,
  })
  payerEmail: string | null;

  @Column({
    name: 'next_due_date',
    type: 'timestamptz',
    nullable: true,
  })
  nextDueDate: Date | null;

  @Column({
    name: 'logo_image_path',
    type: 'varchar',
    length: 254,
    nullable: true,
  })
  logoImagePath: string | null;

  @Column({
    name: 'description',
    type: 'text',
    nullable: true,
  })
  description: string | null;

  @Column({
    name: 'show_related_products',
    type: 'boolean',
    nullable: true,
    default: false,
  })
  showRelatedProducts: boolean | null;

  @Column({
    name: 'active',
    type: 'boolean',
    nullable: true,
    default: true,
  })
  active: boolean | null;

  @ManyToOne(() => CitySchema, { nullable: false })
  @JoinColumn({ name: 'city_id' })
  city: CitySchema;

  @ManyToOne(() => PlanSchema, { nullable: false })
  @JoinColumn({ name: 'plan_id' })
  plan: PlanSchema;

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

  @Column({
    name: 'complement',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  complement: string | null;

  @OneToOne(() => EstablishmentThemeSchema, (theme) => theme.establishment, {
    cascade: ['insert', 'update'],
  })
  theme: EstablishmentThemeSchema;
}
