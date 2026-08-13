import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsFinalToOrderStatuses1786581001969 implements MigrationInterface {
  name = 'AddIsFinalToOrderStatuses1786581001969';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      ADD COLUMN "is_final" boolean NOT NULL DEFAULT false;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      DROP COLUMN "is_final";
    `);
  }
}
