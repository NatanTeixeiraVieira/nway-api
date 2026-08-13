import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFinishedAtToOrders1786581001970 implements MigrationInterface {
  name = 'AddFinishedAtToOrders1786581001970';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD COLUMN "finished_at" TIMESTAMPTZ NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP COLUMN "finished_at";
    `);
  }
}
