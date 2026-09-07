import { MigrationInterface, QueryRunner } from 'typeorm';

// order_number was a platform-wide SERIAL, so the first sale of a brand new
// store could come out as "#48231". It becomes per-establishment: the column
// stays (nothing looks an order up by it — every read is by id), but its
// values are now handed out by a per-establishment counter table instead of a
// global sequence.
export class ScopeOrderNumberPerEstablishment1787320000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "establishment_order_sequences" (
        "establishment_id" UUID NOT NULL,
        "last_number" INTEGER NOT NULL DEFAULT 0,

        CONSTRAINT "pk_establishment_order_sequences"
          PRIMARY KEY ("establishment_id"),

        CONSTRAINT "fk_establishment_order_sequences__establishment"
          FOREIGN KEY ("establishment_id")
          REFERENCES "establishments"("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "orders" ALTER COLUMN "order_number" DROP DEFAULT
    `);

    await queryRunner.query(
      `DROP SEQUENCE IF EXISTS "orders_order_number_seq"`,
    );

    await queryRunner.query(`
      ALTER TABLE "orders" DROP CONSTRAINT "uq_orders__order_number"
    `);

    // Renumber what already exists, per establishment, keeping the order the
    // orders were placed in.
    await queryRunner.query(`
      UPDATE "orders" AS o
      SET "order_number" = renumbered.new_number
      FROM (
        SELECT
          "id",
          ROW_NUMBER() OVER (
            PARTITION BY "establishment_id"
            ORDER BY "created_at", "id"
          ) AS new_number
        FROM "orders"
      ) AS renumbered
      WHERE o."id" = renumbered."id"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD CONSTRAINT "uq_orders__establishment_id_order_number"
      UNIQUE ("establishment_id", "order_number")
    `);

    await queryRunner.query(`
      INSERT INTO "establishment_order_sequences" ("establishment_id", "last_number")
      SELECT "establishment_id", MAX("order_number")
      FROM "orders"
      GROUP BY "establishment_id"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP CONSTRAINT "uq_orders__establishment_id_order_number"
    `);

    // Back to one global sequence: renumber every order platform-wide before
    // restoring the unique constraint, otherwise the per-establishment values
    // collide.
    await queryRunner.query(`
      UPDATE "orders" AS o
      SET "order_number" = renumbered.new_number
      FROM (
        SELECT
          "id",
          ROW_NUMBER() OVER (ORDER BY "created_at", "id") AS new_number
        FROM "orders"
      ) AS renumbered
      WHERE o."id" = renumbered."id"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD CONSTRAINT "uq_orders__order_number" UNIQUE ("order_number")
    `);

    await queryRunner.query(`CREATE SEQUENCE "orders_order_number_seq"`);

    await queryRunner.query(`
      SELECT setval(
        'orders_order_number_seq',
        COALESCE((SELECT MAX("order_number") FROM "orders"), 1)
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ALTER COLUMN "order_number"
      SET DEFAULT nextval('orders_order_number_seq')
    `);

    await queryRunner.query(`
      ALTER SEQUENCE "orders_order_number_seq" OWNED BY "orders"."order_number"
    `);

    await queryRunner.query(`DROP TABLE "establishment_order_sequences"`);
  }
}
