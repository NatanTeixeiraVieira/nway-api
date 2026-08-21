import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductsSearchTrgmIndexes1787270232010 implements MigrationInterface {
  // The published-catalogue search runs
  //   (p.name ILIKE '%term%' OR p.description ILIKE '%term%')
  // which a btree index cannot serve because of the leading wildcard. These
  // are the highest-traffic searches in the product, being customer-facing.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX "idx_products__name_trgm"
      ON "products" USING gin ("name" gin_trgm_ops)
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_products__description_trgm"
      ON "products" USING gin ("description" gin_trgm_ops)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_products__description_trgm"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_products__name_trgm"`);
  }
}
