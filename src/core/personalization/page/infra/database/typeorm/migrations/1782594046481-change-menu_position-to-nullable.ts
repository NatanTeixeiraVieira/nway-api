import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeMenuPositionToNullable1782594046481 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE pages
      ALTER COLUMN menu_position DROP NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE pages
      ALTER COLUMN menu_position SET NOT NULL
    `);
  }
}
