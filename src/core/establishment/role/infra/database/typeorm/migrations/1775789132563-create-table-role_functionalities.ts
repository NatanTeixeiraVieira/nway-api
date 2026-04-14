import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableRoleFunctionalities1775788010621 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE roles_functionalities (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        functionality_id UUID NOT NULL,
        role_id UUID NOT NULL,

        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

        CONSTRAINT uq_roles_functionalities__functionality_id_role_id
          UNIQUE (functionality_id, role_id),

        CONSTRAINT fk_roles_functionalities__functionality_id
          FOREIGN KEY (functionality_id)
          REFERENCES functionalities (id)
          ON DELETE CASCADE,

        CONSTRAINT fk_roles_functionalities__role_id
          FOREIGN KEY (role_id)
          REFERENCES roles (id)
          ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_roles_functionalities__functionality_id
        ON roles_functionalities (functionality_id);
    `);

    await queryRunner.query(`
      CREATE INDEX idx_roles_functionalities__role_id
        ON roles_functionalities (role_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS roles_functionalities;
    `);
  }
}
