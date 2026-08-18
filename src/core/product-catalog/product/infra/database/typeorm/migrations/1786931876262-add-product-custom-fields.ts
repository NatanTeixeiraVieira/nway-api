import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductCustomFields1786931876262 implements MigrationInterface {
  name = 'AddProductCustomFields1786931876262';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "product_custom_fields" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "label" character varying(150) NOT NULL, "field_type" character varying(20) NOT NULL, "required" boolean NOT NULL DEFAULT false, "display_order" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "product_id" uuid, CONSTRAINT "PK_1891d2b98fdfd5f19df5014b7ca" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_product_custom_fields__product_id" ON "product_custom_fields" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "product_custom_field_options" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "label" character varying(100) NOT NULL, "display_order" integer NOT NULL DEFAULT '0', "custom_field_id" uuid, CONSTRAINT "PK_b5584e8823bcfeefd029f0a266e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_product_custom_field_options__custom_field_id" ON "product_custom_field_options" ("custom_field_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "product_custom_fields" ADD CONSTRAINT "FK_dfd6a76a05a2039eb3ba99dda60" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_custom_field_options" ADD CONSTRAINT "FK_a025ebc79c9bfbba4cb57cd3ccd" FOREIGN KEY ("custom_field_id") REFERENCES "product_custom_fields"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product_custom_field_options" DROP CONSTRAINT "FK_a025ebc79c9bfbba4cb57cd3ccd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_custom_fields" DROP CONSTRAINT "FK_dfd6a76a05a2039eb3ba99dda60"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_product_custom_field_options__custom_field_id"`,
    );
    await queryRunner.query(`DROP TABLE "product_custom_field_options"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_product_custom_fields__product_id"`,
    );
    await queryRunner.query(`DROP TABLE "product_custom_fields"`);
  }
}
