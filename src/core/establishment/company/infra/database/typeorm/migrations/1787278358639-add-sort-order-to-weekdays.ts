import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSortOrderToWeekdays1787278358639 implements MigrationInterface {
  name = 'AddSortOrderToWeekdays1787278358639';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "weekdays" ADD COLUMN "sort_order" SMALLINT;
    `);

    // The seven rows were seeded in a single INSERT, so they all share the
    // same created_at and no natural ordering exists. Position them
    // explicitly, Monday first, by their fixed seeded ids.
    await queryRunner.query(`
      UPDATE "weekdays" SET "sort_order" = v.sort_order
      FROM (VALUES
        ('1f2f5b61-2cf7-4473-aab5-2db96d0f8a87'::uuid, 1),
        ('d7c95973-22dd-4b68-8c85-4c0c72d48a4d'::uuid, 2),
        ('6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2'::uuid, 3),
        ('9d3b8df5-14a7-4a8b-a8f8-6a5ef5d32d9f'::uuid, 4),
        ('4cb2d7d4-95d9-470d-a35d-4d2e6df8b5d1'::uuid, 5),
        ('b95e4e88-8f5d-46db-a6b7-2fd9ef9f4c5f'::uuid, 6),
        ('f8c6d8c9-6d35-46d7-9c5e-0e3e56d3b2a1'::uuid, 7)
      ) AS v(id, sort_order)
      WHERE "weekdays"."id" = v.id;
    `);

    await queryRunner.query(`
      ALTER TABLE "weekdays" ALTER COLUMN "sort_order" SET NOT NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE "weekdays"
      ADD CONSTRAINT "uq_weekdays_sort_order" UNIQUE ("sort_order");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "weekdays" DROP CONSTRAINT "uq_weekdays_sort_order";
    `);

    await queryRunner.query(`
      ALTER TABLE "weekdays" DROP COLUMN "sort_order";
    `);
  }
}
