import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableDeliveryPrice1783991082319 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE delivery_price (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        price NUMERIC(6,2) NOT NULL,
        radius_km NUMERIC(2,1) NOT NULL,

        establishment_id UUID NOT NULL,

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMPTZ,

        created_by UUID NOT NULL,
        updated_by UUID NOT NULL,
        deleted_by UUID,

        CONSTRAINT uq_delivery_price__establishment_id_radius_km
          UNIQUE (establishment_id, radius_km),

        CONSTRAINT fk_delivery_price__establishment
          FOREIGN KEY (establishment_id)
          REFERENCES establishments(id),

        CONSTRAINT fk_delivery_price__created_by
          FOREIGN KEY (created_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_delivery_price__updated_by
          FOREIGN KEY (updated_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_delivery_price__deleted_by
          FOREIGN KEY (deleted_by)
          REFERENCES collaborators(id)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_delivery_price__establishment_id
      ON delivery_price(establishment_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE delivery_price;
    `);
  }
}
