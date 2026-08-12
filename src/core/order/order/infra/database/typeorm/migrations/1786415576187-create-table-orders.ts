import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableOrders1786415576187 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "orders" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),

        "establishment_id" UUID NOT NULL,
        "customer_id" UUID NOT NULL,
        "status_id" UUID NOT NULL,

        "cancelation_reason" TEXT NULL,
        "canceled_at" TIMESTAMPTZ NULL,

        "value" NUMERIC(10, 2) NOT NULL,
        "delivery_value" NUMERIC(10, 2) NOT NULL,
        "final_value" NUMERIC(10, 2) NOT NULL,

        "establishment_payment_method_id" UUID NOT NULL,

        "created_at" TIMESTAMPTZ NULL DEFAULT CURRENT_TIMESTAMP,
        "observation" TEXT NULL,

        "order_number" SERIAL NOT NULL,

        CONSTRAINT "pk_orders" PRIMARY KEY ("id"),
        CONSTRAINT "uq_orders__id" UNIQUE ("id"),
        CONSTRAINT "uq_orders__order_number" UNIQUE ("order_number"),

        CONSTRAINT "fk_orders__establishment"
          FOREIGN KEY ("establishment_id")
          REFERENCES "establishments"("id"),

        CONSTRAINT "fk_orders__customer"
          FOREIGN KEY ("customer_id")
          REFERENCES "customers"("id"),

        CONSTRAINT "fk_orders__status"
          FOREIGN KEY ("status_id")
          REFERENCES "order_statuses"("id"),

        CONSTRAINT "fk_orders__establishment_payment_method"
          FOREIGN KEY ("establishment_payment_method_id")
          REFERENCES "establishment_payment_methods"("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_orders_establishment_customer_status_payment" ON "orders" (
        "establishment_id",
        "customer_id",
        "status_id",
        "establishment_payment_method_id"
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_orders_establishment_customer_status_payment";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "orders";
    `);
  }
}
