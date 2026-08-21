import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCustomersSearchTrgmIndexes1787270232012
  implements MigrationInterface
{
  // The establishment's order list searches by customer name and phone:
  //   (customer.name ILIKE '%term%' OR customer.responsible_phone ILIKE ...)
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX "idx_customers__name_trgm"
      ON "customers" USING gin ("name" gin_trgm_ops)
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_customers__responsible_phone_trgm"
      ON "customers" USING gin ("responsible_phone" gin_trgm_ops)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_customers__responsible_phone_trgm"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_customers__name_trgm"`);
  }
}
