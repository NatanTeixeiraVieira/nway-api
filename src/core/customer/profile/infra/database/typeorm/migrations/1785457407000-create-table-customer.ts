import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableCustomer1785457407000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "customers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" varchar(150) NOT NULL,
        "email" varchar(255) NOT NULL,
        "cpf" varchar(11),
        "responsible_phone" varchar(13),
        "active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "disabled_at" timestamptz,

        CONSTRAINT "pk_customers" PRIMARY KEY ("id"),
        CONSTRAINT "uq_customer__email" UNIQUE ("email")
      );
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "customers";`);
  }
}
