import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCollaboratorsEmailUniqueIndex1787270232004
  implements MigrationInterface
{
  // `collaborators.email` is the login identity - AuthGuard resolves the
  // logged-in user by it on every authenticated request - yet it had neither
  // an index nor a uniqueness guarantee. That meant a sequential scan on the
  // hottest path in the API, and `findOne({ where: { email } })` silently
  // returning an arbitrary row if the same email ever existed twice.
  //
  // Partial on `deleted_at IS NULL` for two reasons: it keeps soft-delete
  // working (an email can be reused after the row is deleted), and it is the
  // exact predicate TypeORM generates for the lookup, so the one index serves
  // both purposes.
  //
  // If this fails on an existing database, it is because duplicate live
  // emails are already present - resolve those before deploying rather than
  // dropping the constraint.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_collaborators__email"
      ON "collaborators" ("email")
      WHERE "deleted_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_collaborators__email"`);
  }
}
