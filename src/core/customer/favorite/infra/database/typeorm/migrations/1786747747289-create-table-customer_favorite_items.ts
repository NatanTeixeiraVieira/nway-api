import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableCustomerFavoriteItems1786747747289
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE customer_favorite_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        customer_id UUID NOT NULL,
        product_id UUID NOT NULL,

        created_at TIMESTAMPTZ NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_customer_favorite_items__customer_id
          FOREIGN KEY (customer_id)
          REFERENCES customers(id),

        CONSTRAINT fk_customer_favorite_items__product_id
          FOREIGN KEY (product_id)
          REFERENCES products(id)
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX idx_customer_favorite_items_customer_product
      ON customer_favorite_items (customer_id, product_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE customer_favorite_items;
    `);
  }
}
