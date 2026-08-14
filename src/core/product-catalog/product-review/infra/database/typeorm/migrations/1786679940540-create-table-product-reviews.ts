import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableProductReviews1786679940540 implements MigrationInterface {
  name = 'CreateTableProductReviews1786679940540';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "product_reviews" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "customer_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "rating" integer NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_product_reviews_id" PRIMARY KEY ("id"),
        CONSTRAINT "fk_product_reviews__customer_id"
          FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
          ON DELETE NO ACTION ON UPDATE NO ACTION,
        CONSTRAINT "fk_product_reviews__product_id"
          FOREIGN KEY ("product_id") REFERENCES "products"("id")
          ON DELETE NO ACTION ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_product_reviews__product_id"
      ON "product_reviews" ("product_id")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "idx_product_reviews_customer_product"
      ON "product_reviews" ("customer_id", "product_id")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "public"."idx_product_reviews_customer_product"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."idx_product_reviews__product_id"
    `);

    await queryRunner.query(`DROP TABLE "product_reviews"`);
  }
}
