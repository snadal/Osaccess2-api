import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * feature/154 — move preferredLanguage, infrastructureCodeDigitsForRoomSpaces
 * and cardEncoderSectors from tenant singleton to settings singleton.
 */
export class Feature154MoveTenantFieldsToSettings1779600000000
  implements MigrationInterface
{
  name = 'Feature154MoveTenantFieldsToSettings1779600000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "preferred_language" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "infrastructure_code_digits_for_room_spaces" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "card_encoder_sectors" character varying`,
    );

    await queryRunner.query(`
      UPDATE "settings" s
      SET
        "preferred_language" = COALESCE(s."preferred_language", t."preferred_language", 'EN'),
        "infrastructure_code_digits_for_room_spaces" = COALESCE(
          s."infrastructure_code_digits_for_room_spaces",
          t."infrastructure_code_digits_for_room_spaces",
          4
        ),
        "card_encoder_sectors" = COALESCE(
          s."card_encoder_sectors",
          t."card_encoder_sectors",
          '0111111111111111'
        ),
        "updated_at" = NOW()
      FROM (
        SELECT
          "preferred_language",
          "infrastructure_code_digits_for_room_spaces",
          "card_encoder_sectors"
        FROM "tenant"
        WHERE "deleted_at" IS NULL AND "is_active" = true
        ORDER BY "id" ASC
        LIMIT 1
      ) t
      WHERE s."deleted_at" IS NULL AND s."is_active" = true
    `);

    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "preferred_language"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "infrastructure_code_digits_for_room_spaces"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "card_encoder_sectors"`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "preferred_language" character varying DEFAULT 'EN'`,
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "infrastructure_code_digits_for_room_spaces" integer DEFAULT 4`,
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "card_encoder_sectors" character varying DEFAULT '0111111111111111'`,
    );

    await queryRunner.query(`
      UPDATE "tenant" t
      SET
        "preferred_language" = COALESCE(t."preferred_language", s."preferred_language", 'EN'),
        "infrastructure_code_digits_for_room_spaces" = COALESCE(
          t."infrastructure_code_digits_for_room_spaces",
          s."infrastructure_code_digits_for_room_spaces",
          4
        ),
        "card_encoder_sectors" = COALESCE(
          t."card_encoder_sectors",
          s."card_encoder_sectors",
          '0111111111111111'
        ),
        "updated_at" = NOW()
      FROM (
        SELECT
          "preferred_language",
          "infrastructure_code_digits_for_room_spaces",
          "card_encoder_sectors"
        FROM "settings"
        WHERE "deleted_at" IS NULL AND "is_active" = true
        ORDER BY "updated_at" DESC NULLS LAST, "id" ASC
        LIMIT 1
      ) s
      WHERE t."deleted_at" IS NULL AND t."is_active" = true
    `);

    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "preferred_language"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "infrastructure_code_digits_for_room_spaces"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "card_encoder_sectors"`,
    );
  }
}
