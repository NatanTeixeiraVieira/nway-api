import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeOrderStatusesUniqueIndexPartial1788739853484 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      DROP CONSTRAINT "uq_order_statuses__establishment_id_name"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_order_statuses__establishment_id_name"
      ON "order_statuses" ("establishment_id", "name")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_order_statuses__establishment_id_name"
    `);

    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      ADD CONSTRAINT "uq_order_statuses__establishment_id_name"
      UNIQUE ("establishment_id", "name")
    `);
  }
}
