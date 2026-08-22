import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReplaceForgotPasswordTokenWithResetPasswordToken1787357997521 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "collaborators"
      DROP COLUMN "forgot_password_email_verification_token",
      ADD COLUMN "reset_password_token" varchar(255),
      ADD COLUMN "reset_password_token_created_at" timestamptz
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "collaborators"
      DROP COLUMN "reset_password_token",
      DROP COLUMN "reset_password_token_created_at",
      ADD COLUMN "forgot_password_email_verification_token" uuid
    `);
  }
}
