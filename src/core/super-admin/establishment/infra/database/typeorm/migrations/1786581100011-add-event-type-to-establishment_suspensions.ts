import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEventTypeToEstablishmentSuspensions1786581100011 implements MigrationInterface {
  name = 'AddEventTypeToEstablishmentSuspensions1786581100011';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishment_suspensions"
      ADD COLUMN "event_type" varchar(20) NOT NULL DEFAULT 'suspension';
    `);

    await queryRunner.query(`
      ALTER TABLE "establishment_suspensions"
      ALTER COLUMN "expires_at" DROP NOT NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "establishment_suspensions"
      ALTER COLUMN "expires_at" SET NOT NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE "establishment_suspensions"
      DROP COLUMN "event_type";
    `);
  }
}
