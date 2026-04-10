import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableFunctionalities1775788593332 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE functionalities (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        code VARCHAR(100) NOT NULL,
        name VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,

        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_functionalities__code
        ON functionalities (code);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS functionalities;
    `);
  }
}
