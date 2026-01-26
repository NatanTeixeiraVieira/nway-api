import { MigrationInterface, QueryRunner } from 'typeorm';

export class PopulateFontsTable1769305896323 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO fonts (name) VALUES
        ('Inter'),
        ('Roboto'),
        ('Open Sans'),
        ('Lato'),
        ('Montserrat'),
        ('Poppins'),
        ('Nunito'),
        ('Segoe UI'),
        ('Arial')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM fonts WHERE name IN (
        'Inter',
        'Roboto',
        'Open Sans',
        'Lato',
        'Montserrat',
        'Poppins',
        'Nunito',
        'Segoe UI',
        'Arial'
      )
    `);
  }
}
