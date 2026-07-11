import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Renames MOBILE_ACCESS_KEY → MOBILE_KEY in access_credential and access_key,
 * and updates email_template.action SEND_MOBILE_ACCESS_KEYS → SEND_MOBILE_KEYS.
 */
export class RenameMobileAccessKeyType1779500000000
  implements MigrationInterface
{
  name = 'RenameMobileAccessKeyType1779500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'MOBILE_KEY' WHERE "type" = 'MOBILE_ACCESS_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'MOBILE_KEY' WHERE "type" = 'MOBILE_ACCESS_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "email_template" SET "action" = 'SEND_MOBILE_KEYS' WHERE "action" = 'SEND_MOBILE_ACCESS_KEYS'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "access_credential" SET "type" = 'MOBILE_ACCESS_KEY' WHERE "type" = 'MOBILE_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "access_key" SET "type" = 'MOBILE_ACCESS_KEY' WHERE "type" = 'MOBILE_KEY'`,
    );
    await queryRunner.query(
      `UPDATE "email_template" SET "action" = 'SEND_MOBILE_ACCESS_KEYS' WHERE "action" = 'SEND_MOBILE_KEYS'`,
    );
  }
}
