import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeProductImagesUniqueIndexPartial1788739862479 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product_images"
      DROP CONSTRAINT "uq_product_images__product_id_position"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_product_images__product_id_position"
      ON "product_images" ("product_id", "position")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_product_images__product_id_position"
    `);

    await queryRunner.query(`
      ALTER TABLE "product_images"
      ADD CONSTRAINT "uq_product_images__product_id_position"
      UNIQUE ("product_id", "position")
    `);
  }
}
