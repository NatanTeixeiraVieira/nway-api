import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEmailVerificationToCustomers1788802759437 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "customers"
      ADD COLUMN "email_verified" timestamptz,
      ADD COLUMN "verify_email_token" varchar(255),
      ADD COLUMN "verify_email_token_created_at" timestamptz
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "customers"
      DROP COLUMN "email_verified",
      DROP COLUMN "verify_email_token",
      DROP COLUMN "verify_email_token_created_at"
    `);
  }
}
