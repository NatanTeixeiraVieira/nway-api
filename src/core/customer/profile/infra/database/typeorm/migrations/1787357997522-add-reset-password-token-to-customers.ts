import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddResetPasswordTokenToCustomers1787357997522 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "customers"
      ADD COLUMN "reset_password_token" varchar(255),
      ADD COLUMN "reset_password_token_created_at" timestamptz
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "customers"
      DROP COLUMN "reset_password_token",
      DROP COLUMN "reset_password_token_created_at"
    `);
  }
}
