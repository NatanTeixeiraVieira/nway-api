import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddVerifyEmailCodeAttempts1787245807954 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "collaborators"
      ADD COLUMN "verify_email_code_attempts" integer NOT NULL DEFAULT 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "collaborators"
      DROP COLUMN "verify_email_code_attempts"
    `);
  }
}
