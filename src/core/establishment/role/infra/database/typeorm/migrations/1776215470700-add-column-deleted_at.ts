import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnDeletedAt1776215470700 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE roles_functionalities
      ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE roles_functionalities
      DROP COLUMN deleted_at;
    `);
  }
}
