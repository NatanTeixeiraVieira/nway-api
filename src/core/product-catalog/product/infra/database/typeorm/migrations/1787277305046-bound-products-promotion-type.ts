import { MigrationInterface, QueryRunner } from 'typeorm';

export class BoundProductsPromotionType1787277305046 implements MigrationInterface {
  // Bare `varchar` for a two-value enum ('percent' | 'value').
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      ALTER COLUMN "promotion_type" TYPE varchar(20)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      ALTER COLUMN "promotion_type" TYPE varchar
    `);
  }
}
