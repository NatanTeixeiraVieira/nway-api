import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEstablishmentAndThemeTables1767834406712 implements MigrationInterface {
  name = 'AddEstablishmentAndThemeTables1767834406712';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "fonts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(50) NOT NULL, CONSTRAINT "PK_92c3bb05530017556c195ac4a2f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "establishment_themes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "primary_color" character varying(8) NOT NULL, "secondary_color" character varying(8) NOT NULL, "accent_color" character varying(8) NOT NULL, "background_color" character varying(8) NOT NULL, "surface_color" character varying(8) NOT NULL, "text_primary_color" character varying(8) NOT NULL, "text_secondary_color" character varying(8) NOT NULL, "base_font_size" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" uuid, "font_id" uuid NOT NULL, "establishment_id" uuid NOT NULL, CONSTRAINT "REL_0faaf3b68fc0b81baaa193386e" UNIQUE ("establishment_id"), CONSTRAINT "PK_d3815f25096186dcc081f5e16d0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_establishment_themes__font_id_establishment_id_updated_by" ON "establishment_themes" ("font_id", "establishment_id", "updated_by") `,
    );
    await queryRunner.query(
      `CREATE TABLE "establishments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, "responsible_name" character varying(80) NOT NULL, "responsible_cpf" character varying(11) NOT NULL, "responsible_phone_number" character varying(13) NOT NULL, "postal_code" character varying(8) NOT NULL, "neighborhood" character varying(80) NOT NULL, "street" character varying(120) NOT NULL, "street_number" character varying(10) NOT NULL, "longitude" numeric(11,8) NOT NULL, "latitude" numeric(11,8) NOT NULL, "cnpj" character varying(14) NOT NULL, "corporate_reason" character varying(150) NOT NULL, "establishment_phone_number" character varying(13) NOT NULL, "slug" character varying(150) NOT NULL, "payer_name" character varying(100), "payer_document" character varying(14), "payer_document_type" character varying(4), "payer_email" character varying(254), "next_due_date" TIMESTAMP WITH TIME ZONE, "logo_image_path" character varying(254), "description" text, "show_related_products" boolean DEFAULT false, "active" boolean DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "complement" character varying(150), "city_id" uuid NOT NULL, "plan_id" uuid NOT NULL, CONSTRAINT "UQ_88bbb5a2aba9ffa0d05384ac144" UNIQUE ("cnpj"), CONSTRAINT "UQ_c2b80fa997e89d62585dc31d0e3" UNIQUE ("slug"), CONSTRAINT "PK_7fb6da6c365114ccb61b091bbdf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_establishments__city_id_plan_id" ON "establishments" ("city_id", "plan_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" ADD CONSTRAINT "FK_5f064b5f92f46bcda32aa88fe9c" FOREIGN KEY ("font_id") REFERENCES "fonts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" ADD CONSTRAINT "FK_0faaf3b68fc0b81baaa193386e3" FOREIGN KEY ("establishment_id") REFERENCES "establishments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" ADD CONSTRAINT "FK_49d43e9a6100892086388c9ef34" FOREIGN KEY ("updated_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishments" ADD CONSTRAINT "FK_a99f8b79f37b703f2e7a9ae69d0" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishments" ADD CONSTRAINT "FK_7f1966415138738af8db2b2efc2" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "establishments" DROP CONSTRAINT "FK_7f1966415138738af8db2b2efc2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishments" DROP CONSTRAINT "FK_a99f8b79f37b703f2e7a9ae69d0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" DROP CONSTRAINT "FK_49d43e9a6100892086388c9ef34"`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" DROP CONSTRAINT "FK_0faaf3b68fc0b81baaa193386e3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "establishment_themes" DROP CONSTRAINT "FK_5f064b5f92f46bcda32aa88fe9c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_establishments__city_id_plan_id"`,
    );
    await queryRunner.query(`DROP TABLE "establishments"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_establishment_themes__font_id_establishment_id_updated_by"`,
    );
    await queryRunner.query(`DROP TABLE "establishment_themes"`);
    await queryRunner.query(`DROP TABLE "fonts"`);
  }
}
