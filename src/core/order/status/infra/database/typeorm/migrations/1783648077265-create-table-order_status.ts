import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrderStatuses1783648077265 implements MigrationInterface {
  name = 'CreateOrderStatuses1783648077265';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "order_statuses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(100) NOT NULL,
        "description" text NOT NULL,
        "color" varchar(8) NOT NULL,
        "allow_cancellation" boolean NOT NULL,
        "establishment_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "deleted_at" timestamptz,
        "created_by" uuid,
        "updated_by" uuid,
        "deleted_by" uuid,

        CONSTRAINT "PK_order_statuses" PRIMARY KEY ("id"),
        CONSTRAINT "uq_order_statuses__establishment_id_name"
          UNIQUE ("establishment_id", "name"),

        CONSTRAINT "fk_order_statuses__establishment"
          FOREIGN KEY ("establishment_id")
          REFERENCES "establishments" ("id")
          ON DELETE NO ACTION
          ON UPDATE NO ACTION,

        CONSTRAINT "fk_order_statuses__created_by"
          FOREIGN KEY ("created_by")
          REFERENCES "collaborators" ("id")
          ON DELETE NO ACTION
          ON UPDATE NO ACTION,

        CONSTRAINT "fk_order_statuses__updated_by"
          FOREIGN KEY ("updated_by")
          REFERENCES "collaborators" ("id")
          ON DELETE NO ACTION
          ON UPDATE NO ACTION,

        CONSTRAINT "fk_order_statuses__deleted_by"
          FOREIGN KEY ("deleted_by")
          REFERENCES "collaborators" ("id")
          ON DELETE NO ACTION
          ON UPDATE NO ACTION
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_order_statuses__establishment_id"
      ON "order_statuses" ("establishment_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "idx_order_statuses__establishment_id";
    `);

    await queryRunner.query(`
      DROP TABLE "order_statuses";
    `);
  }
}
