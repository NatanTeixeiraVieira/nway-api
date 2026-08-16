import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSuspensionFieldsToEstablishments1786581100000 implements MigrationInterface {
  name = 'AddSuspensionFieldsToEstablishments1786581100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishments"
      ADD COLUMN "suspended_at" timestamptz,
      ADD COLUMN "suspension_expires_at" timestamptz;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishments"
      DROP COLUMN "suspended_at",
      DROP COLUMN "suspension_expires_at";
    `);
  }
}
