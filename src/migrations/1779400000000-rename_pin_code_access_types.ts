import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Renames legacy access-credential and access-key types to the ONLINE/OFFLINE convention:
 * - PIN_CODE → PIN_CODE_ONLINE
 * - ACCESS_KEYCARD_DATA_ON_CARD → KEYCARD_OFFLINE
 * - ACCESS_KEYCARD_DATA_ON_LOCK → KEYCARD_ONLINE
 *
 * PIN_CODE_OFFLINE is a new type and has no legacy rows to migrate.
 */
export class RenameAccessCredentialTypes1779400000000
  implements MigrationInterface
{
  name = 'RenameAccessCredentialTypes1779400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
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
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'PIN_CODE' WHERE "type" = 'PIN_CODE_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'PIN_CODE' WHERE "type" = 'PIN_CODE_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'ACCESS_KEYCARD_DATA_ON_CARD' WHERE "type" = 'KEYCARD_OFFLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'ACCESS_KEYCARD_DATA_ON_CARD' WHERE "type" = 'KEYCARD_OFFLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK' WHERE "type" = 'KEYCARD_ONLINE'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'ACCESS_KEYCARD_DATA_ON_LOCK' WHERE "type" = 'KEYCARD_ONLINE'`,
    );
  }
}
