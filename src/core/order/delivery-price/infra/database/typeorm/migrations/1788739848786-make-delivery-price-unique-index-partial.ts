import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeDeliveryPriceUniqueIndexPartial1788739848786 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "delivery_price"
      DROP CONSTRAINT "uq_delivery_price__establishment_id_radius_km"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_delivery_price__establishment_id_radius_km"
      ON "delivery_price" ("establishment_id", "radius_km")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_delivery_price__establishment_id_radius_km"
    `);

    await queryRunner.query(`
      ALTER TABLE "delivery_price"
      ADD CONSTRAINT "uq_delivery_price__establishment_id_radius_km"
      UNIQUE ("establishment_id", "radius_km")
    `);
  }
}
