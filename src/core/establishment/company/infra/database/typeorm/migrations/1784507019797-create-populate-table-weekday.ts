import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePopulateTableWeekday1784507019797 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE weekdays (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(13) NOT NULL,
        short_name VARCHAR(3) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      INSERT INTO weekdays (id, name, short_name)
      VALUES
        ('1f2f5b61-2cf7-4473-aab5-2db96d0f8a87', 'Segunda-feira', 'seg'),
        ('d7c95973-22dd-4b68-8c85-4c0c72d48a4d', 'Terça-feira', 'ter'),
        ('6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2', 'Quarta-feira', 'qua'),
        ('9d3b8df5-14a7-4a8b-a8f8-6a5ef5d32d9f', 'Quinta-feira', 'qui'),
        ('4cb2d7d4-95d9-470d-a35d-4d2e6df8b5d1', 'Sexta-feira', 'sex'),
        ('b95e4e88-8f5d-46db-a6b7-2fd9ef9f4c5f', 'Sábado', 'sab'),
        ('f8c6d8c9-6d35-46d7-9c5e-0e3e56d3b2a1', 'Domingo', 'dom');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS weekdays;`);
  }
}
