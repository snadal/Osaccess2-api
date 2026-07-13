import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * feature/154 — backfill NULL operational settings and align DB column defaults.
 * Literal values match `SETTINGS_DEFAULTS` in settings-defaults.util.ts.
 */
export class Feature154SettingsOperationalDefaults1779700000000
  implements MigrationInterface
{
  name = 'Feature154SettingsOperationalDefaults1779700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "settings"
      SET
        "infrastructure_code_digits_for_room_spaces" = COALESCE(
          "infrastructure_code_digits_for_room_spaces",
          4
        ),
        "card_encoder_sectors" = COALESCE(
          NULLIF(TRIM("card_encoder_sectors"), ''),
          '0111111111111111'
        ),
        "updated_at" = NOW()
      WHERE "deleted_at" IS NULL
    `);

    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "has_staff_schedulers_extension" SET DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "infrastructure_code_digits_for_room_spaces" SET DEFAULT 4`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "card_encoder_sectors" SET DEFAULT '0111111111111111'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "has_staff_schedulers_extension" SET DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "infrastructure_code_digits_for_room_spaces" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ALTER COLUMN "card_encoder_sectors" DROP DEFAULT`,
    );
  }
}
