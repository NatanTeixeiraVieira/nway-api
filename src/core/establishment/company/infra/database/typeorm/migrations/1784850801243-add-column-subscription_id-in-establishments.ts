import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnSubscriptionIdInEstablishments1784850801243 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE establishments
      ADD COLUMN subscription_id VARCHAR(255)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE establishments
      DROP COLUMN subscription_id
    `);
  }
}
