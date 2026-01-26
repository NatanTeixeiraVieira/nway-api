import { MigrationInterface, QueryRunner } from 'typeorm';

export class InsertRoleEstablishmentAdminInRoles1769306247580 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO roles (name, description) VALUES
      ('ESTABLISHMENT_ADMIN', 'Administrator do estabelecimento')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM roles WHERE name = 'ESTABLISHMENT_ADMIN'
    `);
  }
}
