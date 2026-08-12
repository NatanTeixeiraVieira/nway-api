import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDeliveryAddressSnapshotToOrders1786496345935
  implements MigrationInterface
{
  name = 'AddDeliveryAddressSnapshotToOrders1786496345935';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
        ADD COLUMN "delivery_postal_code" character varying(8) NOT NULL DEFAULT '',
        ADD COLUMN "delivery_street" character varying(255) NOT NULL DEFAULT '',
        ADD COLUMN "delivery_street_number" character varying(10),
        ADD COLUMN "delivery_complement" character varying(100),
        ADD COLUMN "delivery_neighborhood" character varying(80),
        ADD COLUMN "delivery_city_id" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
        ALTER COLUMN "delivery_postal_code" DROP DEFAULT,
        ALTER COLUMN "delivery_street" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
        ADD CONSTRAINT "fk_orders__delivery_city"
        FOREIGN KEY ("delivery_city_id") REFERENCES "cities"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders" DROP CONSTRAINT "fk_orders__delivery_city"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
        DROP COLUMN "delivery_postal_code",
        DROP COLUMN "delivery_street",
        DROP COLUMN "delivery_street_number",
        DROP COLUMN "delivery_complement",
        DROP COLUMN "delivery_neighborhood",
        DROP COLUMN "delivery_city_id"
    `);
  }
}
