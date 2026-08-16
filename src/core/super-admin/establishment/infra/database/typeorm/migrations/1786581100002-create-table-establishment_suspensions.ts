import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableEstablishmentSuspensions1786581100002 implements MigrationInterface {
  name = 'CreateTableEstablishmentSuspensions1786581100002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "establishment_suspensions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "establishment_id" uuid NOT NULL,
        "suspended_at" timestamptz NOT NULL,
        "expires_at" timestamptz NOT NULL,
        "suspension_reason" text NOT NULL,
        "reactivated_at" timestamptz,
        "reactivation_reason" text,
        "auto_expired" boolean NOT NULL DEFAULT false,
        "created_at" timestamptz DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "pk_establishment_suspensions" PRIMARY KEY ("id"),
        CONSTRAINT "fk_establishment_suspensions__establishment_id"
          FOREIGN KEY ("establishment_id") REFERENCES "establishments" ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_establishment_suspensions__establishment_id"
      ON "establishment_suspensions" ("establishment_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "establishment_suspensions";`);
  }
}
