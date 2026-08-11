import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsSystemToOrderStatuses1786412365196 implements MigrationInterface {
  name = 'AddIsSystemToOrderStatuses1786412365196';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      ADD COLUMN "is_system" boolean NOT NULL DEFAULT false;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "order_statuses"
      DROP COLUMN "is_system";
    `);
  }
}
