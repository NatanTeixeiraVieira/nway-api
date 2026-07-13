import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableEstablishmentPaymentMethods1783867409273 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE establishment_payment_methods (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        name VARCHAR(150) NOT NULL,
        active BOOLEAN NOT NULL,

        establishment_id UUID NOT NULL,
        payment_method_id UUID,
        created_by UUID NOT NULL,
        updated_by UUID NOT NULL,
        deleted_by UUID,

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMPTZ,

        CONSTRAINT fk_establishment_payment_methods__establishment
          FOREIGN KEY (establishment_id)
          REFERENCES establishments(id),

        CONSTRAINT fk_establishment_payment_methods__payment_method
          FOREIGN KEY (payment_method_id)
          REFERENCES payment_methods(id),

        CONSTRAINT fk_establishment_payment_methods__created_by
          FOREIGN KEY (created_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_establishment_payment_methods__updated_by
          FOREIGN KEY (updated_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_establishment_payment_methods__deleted_by
          FOREIGN KEY (deleted_by)
          REFERENCES collaborators(id)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_establishment_payment_methods__establishment_id
      ON establishment_payment_methods (establishment_id);
    `);

    await queryRunner.query(`
      CREATE INDEX idx_establishment_payment_methods__payment_method_id
      ON establishment_payment_methods (payment_method_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_establishment_payment_methods__payment_method_id;
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_establishment_payment_methods__establishment_id;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS establishment_payment_methods;
    `);
  }
}
