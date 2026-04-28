import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTablePages1777235660009 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "pages" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),

        "title" varchar(255) NOT NULL,
        "menu_label" varchar(100) NOT NULL,
        "menu_position" integer NOT NULL,
        "template_code" varchar(50),
        "is_active" boolean DEFAULT true,

        "content_id" uuid NOT NULL,
        "establishment_id" uuid NOT NULL,

        "created_by" uuid NOT NULL,
        "updated_by" uuid NOT NULL,
        "deleted_by" uuid,

        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "deleted_at" timestamptz
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_pages__establishment_id"
      ON "pages" ("establishment_id");
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_pages__content_id"
      ON "pages" ("content_id");
    `);

    await queryRunner.query(`
      ALTER TABLE "pages"
      ADD CONSTRAINT "fk_pages__establishment"
      FOREIGN KEY ("establishment_id")
      REFERENCES "establishments"("id")
    `);

    await queryRunner.query(`
      ALTER TABLE "pages"
      ADD CONSTRAINT "fk_pages__created_by"
      FOREIGN KEY ("created_by")
      REFERENCES "collaborators"("id");
    `);

    await queryRunner.query(`
      ALTER TABLE "pages"
      ADD CONSTRAINT "fk_pages__updated_by"
      FOREIGN KEY ("updated_by")
      REFERENCES "collaborators"("id");
    `);

    await queryRunner.query(`
      ALTER TABLE "pages"
      ADD CONSTRAINT "fk_pages__deleted_by"
      FOREIGN KEY ("deleted_by")
      REFERENCES "collaborators"("id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "fk_pages__deleted_by";
    `);

    await queryRunner.query(`
      ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "fk_pages__updated_by";
    `);

    await queryRunner.query(`
      ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "fk_pages__created_by";
    `);

    await queryRunner.query(`
      ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "fk_pages__establishment";
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_pages__content_id";
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_pages__establishment_id";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "pages";
    `);
  }
}
