import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableOpeningHours1784507243593 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE opening_hours (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        start_time TIME NOT NULL,
        end_time TIME NOT NULL,

        weekday_id UUID NOT NULL,
        establishment_id UUID NOT NULL,

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMPTZ NULL,

        created_by UUID NOT NULL,
        updated_by UUID NOT NULL,
        deleted_by UUID NULL,

        CONSTRAINT fk_opening_hours_weekday
          FOREIGN KEY (weekday_id)
          REFERENCES weekdays(id),

        CONSTRAINT fk_opening_hours_establishment
          FOREIGN KEY (establishment_id)
          REFERENCES establishments(id),

        CONSTRAINT fk_opening_hours_created_by
          FOREIGN KEY (created_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_opening_hours_updated_by
          FOREIGN KEY (updated_by)
          REFERENCES collaborators(id),

        CONSTRAINT fk_opening_hours_deleted_by
          FOREIGN KEY (deleted_by)
          REFERENCES collaborators(id)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_opening_hours_establishment
        ON opening_hours(establishment_id);

      CREATE INDEX idx_opening_hours_weekday
        ON opening_hours(weekday_id);

      CREATE INDEX idx_opening_hours_deleted_at
        ON opening_hours(deleted_at);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS opening_hours;`);
  }
}
