import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnFaviconImagePath1782676821599 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE establishments
      ADD COLUMN favicon_image_path VARCHAR(254)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE establishments
      DROP COLUMN favicon_image_path
    `);
  }
}
