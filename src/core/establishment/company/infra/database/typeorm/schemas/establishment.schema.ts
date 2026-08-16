import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { OpeningHourSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/opening-hour.schema';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { EstablishmentRefSchema } from '@/shared/infra/database/typeorm/schemas/establishment-ref.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';

@Entity('establishments')
@Index('idx_establishments__city_id_plan_id', ['city', 'plan'])
export class EstablishmentSchema extends EstablishmentRefSchema<EstablishmentSchema> {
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
  legalName: string;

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
    name: 'favicon_image_path',
    type: 'varchar',
    length: 254,
    nullable: true,
  })
  faviconImagePath: string | null;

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

  @Column({
    name: 'subscription_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  subscriptionId: string | null;

  @Column({
    name: 'suspended_at',
    type: 'timestamptz',
    nullable: true,
  })
  suspendedAt: Date | null;

  @Column({
    name: 'suspension_expires_at',
    type: 'timestamptz',
    nullable: true,
  })
  suspensionExpiresAt: Date | null;

  @Column({
    name: 'deactivated_at',
    type: 'timestamptz',
    nullable: true,
  })
  deactivatedAt: Date | null;

  @Column({
    name: 'reactivation_requested_at',
    type: 'timestamptz',
    nullable: true,
  })
  reactivationRequestedAt: Date | null;

  @Column({
    name: 'reactivation_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  reactivationToken: string | null;

  @Column({
    name: 'reactivation_token_created_at',
    type: 'timestamptz',
    nullable: true,
  })
  reactivationTokenCreatedAt: Date | null;

  @Column({
    name: 'stripe_customer_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  stripeCustomerId: string | null;

  @OneToMany(
    () => OpeningHourSchema,
    (openingHours) => openingHours.establishment,
    { cascade: ['insert', 'update', 'soft-remove'] },
  )
  openingHours: OpeningHourSchema[];
}
