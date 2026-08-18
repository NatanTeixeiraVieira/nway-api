import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropCartItemUniqueAndAddCustomFieldAnswers1786932343610 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE customer_cart_items
        DROP CONSTRAINT uq_customer_cart_items__customer_id_product_id;
    `);

    await queryRunner.query(`
      CREATE TABLE customer_cart_item_custom_field_answers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        cart_item_id UUID NOT NULL,
        custom_field_id UUID NOT NULL,
        answer_text VARCHAR(255) NULL,
        answer_option_id UUID NULL,

        CONSTRAINT chk_customer_cart_item_custom_field_answers__answer
          CHECK (answer_text IS NOT NULL OR answer_option_id IS NOT NULL),

        CONSTRAINT fk_customer_cart_item_custom_field_answers__cart_item
          FOREIGN KEY (cart_item_id)
          REFERENCES customer_cart_items(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_customer_cart_item_custom_field_answers__custom_field
          FOREIGN KEY (custom_field_id)
          REFERENCES product_custom_fields(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_customer_cart_item_custom_field_answers__answer_option
          FOREIGN KEY (answer_option_id)
          REFERENCES product_custom_field_options(id)
          ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_customer_cart_item_custom_field_answers__cart_item_id
      ON customer_cart_item_custom_field_answers(cart_item_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX idx_customer_cart_item_custom_field_answers__cart_item_id;
    `);

    await queryRunner.query(`
      DROP TABLE customer_cart_item_custom_field_answers;
    `);

    await queryRunner.query(`
      ALTER TABLE customer_cart_items
        ADD CONSTRAINT uq_customer_cart_items__customer_id_product_id
        UNIQUE (customer_id, product_id);
    `);
  }
}
