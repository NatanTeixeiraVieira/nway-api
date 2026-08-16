import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDeactivationFieldsToEstablishments1786581100010 implements MigrationInterface {
  name = 'AddDeactivationFieldsToEstablishments1786581100010';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishments"
      ADD COLUMN "deactivated_at" timestamptz,
      ADD COLUMN "reactivation_requested_at" timestamptz,
      ADD COLUMN "reactivation_token" varchar(255),
      ADD COLUMN "reactivation_token_created_at" timestamptz,
      ADD COLUMN "stripe_customer_id" varchar(255);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishments"
      DROP COLUMN "deactivated_at",
      DROP COLUMN "reactivation_requested_at",
      DROP COLUMN "reactivation_token",
      DROP COLUMN "reactivation_token_created_at",
      DROP COLUMN "stripe_customer_id";
    `);
  }
}
