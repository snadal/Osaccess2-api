import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class EnforceSettingsSingleton1779800000000 implements MigrationInterface {
  name = 'EnforceSettingsSingleton1779800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Keep the most recently updated active row; soft-delete the rest.
    await queryRunner.query(`
      WITH canonical AS (
        SELECT id
        FROM "settings"
        WHERE "deleted_at" IS NULL AND "is_active" = true
        ORDER BY "updated_at" DESC NULLS LAST, "id" ASC
        LIMIT 1
      )
      UPDATE "settings" s
      SET
        "deleted_at" = COALESCE(s."deleted_at", NOW()),
        "is_active" = false,
        "updated_at" = NOW()
      WHERE s."deleted_at" IS NULL
        AND s."is_active" = true
        AND s."id" NOT IN (SELECT id FROM canonical)
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_settings_singleton_active"
      ON "settings" ((1))
      WHERE "deleted_at" IS NULL AND "is_active" = true
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_settings_singleton_active"`,
    );
  }
}
