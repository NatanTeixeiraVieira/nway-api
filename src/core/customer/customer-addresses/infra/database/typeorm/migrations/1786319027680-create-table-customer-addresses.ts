import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableCustomerAddresses1786319027680 implements MigrationInterface {
  name = 'CreateTableCustomerAddresses1786319027680';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "customer_addresses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "customer_id" uuid NOT NULL,
        "name" character varying(100) NOT NULL,
        "postal_code" character varying(8) NOT NULL,
        "street" character varying(255) NOT NULL,
        "street_number" character varying(10),
        "complement" character varying(100),
        "neighborhood" character varying(80),
        "city_id" uuid NOT NULL,
        "is_default" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_customer_addresses_id" PRIMARY KEY ("id"),
        CONSTRAINT "fk_customer_addresses__customer_id"
          FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
          ON DELETE NO ACTION ON UPDATE NO ACTION,
        CONSTRAINT "fk_customer_addresses__city_id"
          FOREIGN KEY ("city_id") REFERENCES "cities"("id")
          ON DELETE NO ACTION ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_customer_addresses__customer_id"
      ON "customer_addresses" ("customer_id")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_customer_addresses__customer_id_is_default"
      ON "customer_addresses" ("customer_id")
      WHERE "is_default" = true AND "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "public"."uq_customer_addresses__customer_id_is_default"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."idx_customer_addresses__customer_id"
    `);

    await queryRunner.query(`DROP TABLE "customer_addresses"`);
  }
}
