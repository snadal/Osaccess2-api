import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * feature/154 — unified schema changes since production (177930).
 *
 * Applies, in order:
 * - Access credential / access key type renames (PIN_CODE, keycard, MOBILE_KEY)
 * - email_template action rename (SEND_MOBILE_KEYS)
 * - settings.use_queues column (default false; never lived on tenant in production)
 * - Singleton enforcement for settings and tenant (partial unique indexes)
 */
export class Feature154AccessTypesUseQueuesSingletons1779400000000
  implements MigrationInterface
{
  name = 'Feature154AccessTypesUseQueuesSingletons1779400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // --- Access credential / key type renames ---

    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'PIN_CODE_ONLINE' WHERE "type" = 'PIN_CODE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'PIN_CODE_ONLINE' WHERE "type" = 'PIN_CODE'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'KEYCARD_OFFLINE' WHERE "type" = 'ACCESS_KEYCARD_DATA_ON_CARD'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'KEYCARD_OFFLINE' WHERE "type" = 'ACCESS_KEYCARD_DATA_ON_CARD'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'KEYCARD_ONLINE' WHERE "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'KEYCARD_ONLINE' WHERE "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK'`,
    );

    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'MOBILE_KEY' WHERE "type" = 'MOBILE_ACCESS_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'MOBILE_KEY' WHERE "type" = 'MOBILE_ACCESS_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "email_template" SET "action" = 'SEND_MOBILE_KEYS' WHERE "action" = 'SEND_MOBILE_ACCESS_KEYS'`,
    );

    // --- settings.use_queues (direct; production never had tenant.use_queues) ---

    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "use_queues" boolean NOT NULL DEFAULT false`,
    );

    // --- Singleton enforcement: settings ---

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

    // --- Singleton enforcement: tenant ---

    await queryRunner.query(`
      WITH canonical AS (
        SELECT id
        FROM "tenant"
        WHERE "deleted_at" IS NULL AND "is_active" = true
        ORDER BY "updated_at" DESC NULLS LAST, "id" ASC
        LIMIT 1
      )
      UPDATE "tenant" t
      SET
        "deleted_at" = COALESCE(t."deleted_at", NOW()),
        "is_active" = false,
        "updated_at" = NOW()
      WHERE t."deleted_at" IS NULL
        AND t."is_active" = true
        AND t."id" NOT IN (SELECT id FROM canonical)
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_tenant_singleton_active"
      ON "tenant" ((1))
      WHERE "deleted_at" IS NULL AND "is_active" = true
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_tenant_singleton_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_settings_singleton_active"`,
    );

    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "use_queues"`,
    );

    await queryRunner.query(
      `UPDATE "email_template" SET "action" = 'SEND_MOBILE_ACCESS_KEYS' WHERE "action" = 'SEND_MOBILE_KEYS'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'MOBILE_ACCESS_KEY' WHERE "type" = 'MOBILE_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'MOBILE_ACCESS_KEY' WHERE "type" = 'MOBILE_KEY'`,
    );

    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK' WHERE "type" = 'KEYCARD_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK' WHERE "type" = 'KEYCARD_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'ACCESS_KEYCARD_DATA_ON_CARD' WHERE "type" = 'KEYCARD_OFFLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'ACCESS_KEYCARD_DATA_ON_CARD' WHERE "type" = 'KEYCARD_OFFLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'PIN_CODE' WHERE "type" = 'PIN_CODE_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'PIN_CODE' WHERE "type" = 'PIN_CODE_ONLINE'`,
    );
  }
}
