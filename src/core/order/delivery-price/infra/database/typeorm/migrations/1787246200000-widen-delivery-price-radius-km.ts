import { MigrationInterface, QueryRunner } from 'typeorm';

export class WidenDeliveryPriceRadiusKm1787246200000 implements MigrationInterface {
  // radius_km was numeric(2,1), which tops out at 9.9 km, while both the DTO
  // and the domain validator accepted up to 1000. Any radius of 10 km or more
  // passed every validation layer and then failed on insert with a Postgres
  // numeric overflow, surfacing as a 500.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE delivery_price
      ALTER COLUMN radius_km TYPE numeric(5,1)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Only reversible while every stored radius still fits in numeric(2,1).
    await queryRunner.query(`
      ALTER TABLE delivery_price
      ALTER COLUMN radius_km TYPE numeric(2,1)
    `);
  }
}
