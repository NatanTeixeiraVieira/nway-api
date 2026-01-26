import { MigrationInterface, QueryRunner } from 'typeorm';

export class PopulatePlansTable1769286358086 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO plans (name, price, description) VALUES
      ('Normal', 50, 'Plano normal com acesso total ao estabelecimento')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
