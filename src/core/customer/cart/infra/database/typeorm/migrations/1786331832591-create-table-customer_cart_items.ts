import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableCustomerCartItems1786331832591 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE customer_cart_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        customer_id UUID NOT NULL,
        product_id UUID NOT NULL,
        quantity INTEGER NOT NULL,

        created_at TIMESTAMPTZ NULL,

        CONSTRAINT uq_customer_cart_items__customer_id_product_id
          UNIQUE (customer_id, product_id),

        CONSTRAINT fk_customer_cart_items__customer_id
          FOREIGN KEY (customer_id)
          REFERENCES customers(id),

        CONSTRAINT fk_customer_cart_items__product_id
          FOREIGN KEY (product_id)
          REFERENCES products(id)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_customer_cart_items__customer_id
      ON customer_cart_items(customer_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE customer_cart_items;
    `);
  }
}
