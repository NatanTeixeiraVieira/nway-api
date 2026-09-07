import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeRolesFunctionalitiesUniqueIndexPartial1788739857898 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "roles_functionalities"
      DROP CONSTRAINT "uq_roles_functionalities__functionality_id_role_id"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_roles_functionalities__functionality_id_role_id"
      ON "roles_functionalities" ("functionality_id", "role_id")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_roles_functionalities__functionality_id_role_id"
    `);

    await queryRunner.query(`
      ALTER TABLE "roles_functionalities"
      ADD CONSTRAINT "uq_roles_functionalities__functionality_id_role_id"
      UNIQUE ("functionality_id", "role_id")
    `);
  }
}
