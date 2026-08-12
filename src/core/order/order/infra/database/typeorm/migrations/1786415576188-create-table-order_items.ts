import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableOrderItems1786415576188 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "order_items" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),

        "order_id" UUID NOT NULL,
        "product_id" UUID NOT NULL,

        "product_name" VARCHAR(250) NOT NULL,
        "quantity" INTEGER NOT NULL,
        "unit_price" NUMERIC(10, 2) NOT NULL,
        "total_value" NUMERIC(10, 2) NOT NULL,

        "created_at" TIMESTAMPTZ NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT "pk_order_items" PRIMARY KEY ("id"),
        CONSTRAINT "uq_order_items__id" UNIQUE ("id"),

        CONSTRAINT "fk_order_items__order"
          FOREIGN KEY ("order_id")
          REFERENCES "orders"("id"),

        CONSTRAINT "fk_order_items__product"
          FOREIGN KEY ("product_id")
          REFERENCES "products"("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_order_items_product_order" ON "order_items" ("product_id", "order_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_order_items_product_order";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "order_items";
    `);
  }
}
