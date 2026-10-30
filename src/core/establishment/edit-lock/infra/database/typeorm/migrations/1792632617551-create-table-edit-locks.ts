import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableEditLocks1792632617551 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE edit_locks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        establishment_id UUID NOT NULL,
        resource_type VARCHAR(30) NOT NULL,
        resource_id UUID NOT NULL,

        collaborator_id UUID NOT NULL,
        session_id UUID NOT NULL,

        acquired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),

        CONSTRAINT uq_edit_locks__establishment_id_resource_type_resource_id
          UNIQUE (establishment_id, resource_type, resource_id),

        CONSTRAINT fk_edit_locks__establishment_id
          FOREIGN KEY (establishment_id)
          REFERENCES establishments (id)
          ON DELETE CASCADE,

        CONSTRAINT fk_edit_locks__collaborator_id
          FOREIGN KEY (collaborator_id)
          REFERENCES collaborators (id)
          ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_edit_locks__collaborator_id
        ON edit_locks (collaborator_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS idx_edit_locks__collaborator_id;`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS edit_locks;`);
  }
}
