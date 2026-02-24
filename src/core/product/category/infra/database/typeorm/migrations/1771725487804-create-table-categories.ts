import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableCategories1771725487804 implements MigrationInterface {
  name = 'CreateTableCategories1771725487804';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(150) NOT NULL,
        "position" integer,
        "establishment_id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        "created_by" uuid NOT NULL,
        "updated_by" uuid NOT NULL,
        "deleted_by" uuid,
        CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"),
        CONSTRAINT "uq_categories__establishment_id_position"
          UNIQUE ("establishment_id", "position")
          DEFERRABLE INITIALLY DEFERRED,
        CONSTRAINT chk_categories_position_when_not_deleted
          CHECK (
            deleted_at IS NOT NULL
            OR position IS NOT NULL
          )
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_categories__establishment_id"
      ON "categories" ("establishment_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "categories"
      DROP CONSTRAINT "uq_categories__establishment_id_position"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."idx_categories__establishment_id"
    `);

    await queryRunner.query(`DROP TABLE "categories"`);
  }
}
