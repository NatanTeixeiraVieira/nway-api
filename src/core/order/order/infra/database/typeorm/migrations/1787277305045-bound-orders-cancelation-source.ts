import { MigrationInterface, QueryRunner } from 'typeorm';

export class BoundOrdersCancelationSource1787277305045 implements MigrationInterface {
  // Declared as bare `varchar` - unbounded - for a value that is one of a
  // couple of short internal markers.
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      ALTER COLUMN "cancelation_source" TYPE varchar(20)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      ALTER COLUMN "cancelation_source" TYPE varchar
    `);
  }
}
