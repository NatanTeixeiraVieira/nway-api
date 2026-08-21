import { MigrationInterface, QueryRunner } from 'typeorm';

export class EnablePgTrgm1787270232005 implements MigrationInterface {
  // Every free-text search in the API is a leading-wildcard ILIKE
  // ('%term%'), which no btree index can serve. pg_trgm is what makes those
  // indexable; the indexes themselves live in each owning module's
  // migrations, which run after this one.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
  }

  public async down(): Promise<void> {
    // Intentionally not dropped: other objects may depend on the extension.
  }
}
