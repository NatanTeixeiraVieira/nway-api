import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableOrderItemCustomFieldAnswers1786932612810 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "order_item_custom_field_answers" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),

        "order_item_id" UUID NOT NULL,
        "field_label" VARCHAR(150) NOT NULL,
        "answer_value" VARCHAR(255) NOT NULL,

        "created_at" TIMESTAMPTZ NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT "pk_order_item_custom_field_answers" PRIMARY KEY ("id"),

        CONSTRAINT "fk_order_item_custom_field_answers__order_item"
          FOREIGN KEY ("order_item_id")
          REFERENCES "order_items"("id")
          ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_order_item_custom_field_answers__order_item_id"
      ON "order_item_custom_field_answers" ("order_item_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_order_item_custom_field_answers__order_item_id";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "order_item_custom_field_answers";
    `);
  }
}
