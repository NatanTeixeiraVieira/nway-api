import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCollaboratorsAndRolesTables1769280911537 implements MigrationInterface {
  name = 'AddCollaboratorsAndRolesTables1769280911537';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "description" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "establishment_id" uuid, "created_by" uuid, "updated_by" uuid, "deleted_by" uuid, CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_role__establishment_id" ON "roles" ("establishment_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "name" character varying(100) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "email" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "email_verified" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "verify_email_code" character varying(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "verify_email_code_created_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "forgot_password_email_verification_token" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "active" boolean DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "collaborators" ADD "role_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "establishment_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "created_by" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "updated_by" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD "deleted_by" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD CONSTRAINT "FK_158badcad5f4cb115d83bc9e530" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD CONSTRAINT "FK_283e38fa96fc0339c8157fc66ad" FOREIGN KEY ("establishment_id") REFERENCES "establishments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD CONSTRAINT "FK_93a7f8d818b1970701eb4230d5d" FOREIGN KEY ("created_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD CONSTRAINT "FK_24415aaa8dc6e5fe107d29ecdb5" FOREIGN KEY ("updated_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" ADD CONSTRAINT "FK_10d642c87afa7d812f7ea1cf644" FOREIGN KEY ("deleted_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_da009c12e6f3354e339a5bfd2a1" FOREIGN KEY ("establishment_id") REFERENCES "establishments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_4a39f3095781cdd9d6061afaae5" FOREIGN KEY ("created_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_747b580d73db0ad78963d78b076" FOREIGN KEY ("updated_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_6afbac9a2aa8004821807ed92c8" FOREIGN KEY ("deleted_by") REFERENCES "collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_6afbac9a2aa8004821807ed92c8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_747b580d73db0ad78963d78b076"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_4a39f3095781cdd9d6061afaae5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_da009c12e6f3354e339a5bfd2a1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP CONSTRAINT "FK_10d642c87afa7d812f7ea1cf644"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP CONSTRAINT "FK_24415aaa8dc6e5fe107d29ecdb5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP CONSTRAINT "FK_93a7f8d818b1970701eb4230d5d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP CONSTRAINT "FK_283e38fa96fc0339c8157fc66ad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP CONSTRAINT "FK_158badcad5f4cb115d83bc9e530"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "deleted_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "updated_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "created_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "establishment_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "role_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "deleted_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "updated_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(`ALTER TABLE "collaborators" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "forgot_password_email_verification_token"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "verify_email_code_created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "verify_email_code"`,
    );
    await queryRunner.query(
      `ALTER TABLE "collaborators" DROP COLUMN "email_verified"`,
    );
    await queryRunner.query(`ALTER TABLE "collaborators" DROP COLUMN "email"`);
    await queryRunner.query(`ALTER TABLE "collaborators" DROP COLUMN "name"`);
    await queryRunner.query(`DROP INDEX "public"."idx_role__establishment_id"`);
    await queryRunner.query(`DROP TABLE "roles"`);
  }
}
