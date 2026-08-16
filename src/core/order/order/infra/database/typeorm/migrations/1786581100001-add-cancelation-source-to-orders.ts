import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCancelationSourceToOrders1786581100001 implements MigrationInterface {
  name = 'AddCancelationSourceToOrders1786581100001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD COLUMN "cancelation_source" varchar;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP COLUMN "cancelation_source";
    `);
  }
}
