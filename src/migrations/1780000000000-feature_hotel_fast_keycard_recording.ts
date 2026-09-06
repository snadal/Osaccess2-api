import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Fast KEYCARD_OFFLINE recording: tenant flag + blacklist/lookup indexes.
 */
export class FeatureHotelFastKeycardRecording1780000000000
  implements MigrationInterface
{
  name = 'FeatureHotelFastKeycardRecording1780000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "hotel_fast_keycard_recording" boolean NOT NULL DEFAULT false`,
    );

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_access_key_type_recorded"
      ON "access_key" ("type", "is_recorded")
      WHERE "value" IS NOT NULL AND "value" <> ''
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_access_key_access_credential_id"
      ON "access_key" ("access_credential_id")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_access_key_access_credential_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_access_key_type_recorded"`,
    );
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "hotel_fast_keycard_recording"`,
    );
  }
}
