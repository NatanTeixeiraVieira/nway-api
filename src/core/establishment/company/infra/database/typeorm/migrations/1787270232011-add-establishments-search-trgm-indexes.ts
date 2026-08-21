import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEstablishmentsSearchTrgmIndexes1787270232011 implements MigrationInterface {
  // Storefront discovery: (e.name ILIKE '%term%' OR e.description ILIKE ...).
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX "idx_establishments__name_trgm"
      ON "establishments" USING gin ("name" gin_trgm_ops)
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_establishments__description_trgm"
      ON "establishments" USING gin ("description" gin_trgm_ops)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_establishments__description_trgm"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_establishments__name_trgm"`,
    );
  }
}
