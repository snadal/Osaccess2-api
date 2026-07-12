import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * feature/154 — align access-credential extension flags 1:1 with the five
 * supported credential methods (online/offline PIN and keycard + mobile key).
 */
export class Feature154AccessCredentialExtensions1779500000000
  implements MigrationInterface
{
  name = 'Feature154AccessCredentialExtensions1779500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_mobile_key_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_pin_code_online_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_pin_code_offline_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_keycard_offline_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_keycard_online_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );

    await queryRunner.query(`
      UPDATE "settings"
      SET
        "has_mobile_key_access_credential_extension" = "has_ekey_access_credential_extension",
        "has_pin_code_online_access_credential_extension" = "has_passcode_access_credential_extension",
        "has_pin_code_offline_access_credential_extension" = "has_passcode_access_credential_extension",
        "has_keycard_offline_access_credential_extension" = (
          "has_mifare_classic_card_access_credential_extension"
          OR "has_mifare_desfire_card_access_credential_extension"
        ),
        "has_keycard_online_access_credential_extension" = (
          "has_mifare_classic_card_access_credential_extension"
          OR "has_mifare_desfire_card_access_credential_extension"
        )
    `);

    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_mifare_classic_card_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_mifare_desfire_card_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_passcode_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_ekey_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_wallet_access_credential_extension"`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_mifare_classic_card_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_mifare_desfire_card_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_passcode_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_ekey_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "has_wallet_access_credential_extension" boolean NOT NULL DEFAULT false`,
    );

    await queryRunner.query(`
      UPDATE "settings"
      SET
        "has_ekey_access_credential_extension" = "has_mobile_key_access_credential_extension",
        "has_passcode_access_credential_extension" = (
          "has_pin_code_online_access_credential_extension"
          OR "has_pin_code_offline_access_credential_extension"
        ),
        "has_mifare_classic_card_access_credential_extension" = (
          "has_keycard_offline_access_credential_extension"
          OR "has_keycard_online_access_credential_extension"
        ),
        "has_mifare_desfire_card_access_credential_extension" = (
          "has_keycard_offline_access_credential_extension"
          OR "has_keycard_online_access_credential_extension"
        )
    `);

    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_mobile_key_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_pin_code_online_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_pin_code_offline_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_keycard_offline_access_credential_extension"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "has_keycard_online_access_credential_extension"`,
    );
  }
}
