import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Tenant DB: extension discriminator values STAFF_MANAGEMENT → STAFF (and HOTEL/OFFICE).
 * Idempotent UPDATEs so mixed-state tenants stay consistent.
 *
 * Legacy values are built via concatenation so automated refactors do not rewrite SQL.
 */
export class ShortenManagementExtensionValues1778400000000
  implements MigrationInterface
{
  name = 'ShortenManagementExtensionValues1778400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'user',
      'role',
      'scheduler',
      'access_scheduler',
      'access_profile',
      'access_policy',
      'access_key',
      'access_credential',
      'email_template',
    ] as const;

    const legacyStaff = 'STAFF' + '_MANAGEMENT';
    const legacyHotel = 'HOTEL' + '_MANAGEMENT';
    const legacyOffice = 'OFFICE' + '_MANAGEMENT';

    for (const table of tables) {
      const has = await queryRunner.hasTable(table);
      if (!has) continue;

      await queryRunner.query(
        `UPDATE "${table}" SET extension = 'STAFF' WHERE extension = '` +
          legacyStaff +
          `'`,
      );
      await queryRunner.query(
        `UPDATE "${table}" SET extension = 'HOTEL' WHERE extension = '` +
          legacyHotel +
          `'`,
      );
      await queryRunner.query(
        `UPDATE "${table}" SET extension = 'OFFICE' WHERE extension = '` +
          legacyOffice +
          `'`,
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'user',
      'role',
      'scheduler',
      'access_scheduler',
      'access_profile',
      'access_policy',
      'access_key',
      'access_credential',
      'email_template',
    ] as const;

    const legacyStaff = 'STAFF' + '_MANAGEMENT';
    const legacyHotel = 'HOTEL' + '_MANAGEMENT';
    const legacyOffice = 'OFFICE' + '_MANAGEMENT';

    for (const table of tables) {
      const has = await queryRunner.hasTable(table);
      if (!has) continue;

      await queryRunner.query(
        `UPDATE "${table}" SET extension = '` +
          legacyStaff +
          `' WHERE extension = 'STAFF'`,
      );
      await queryRunner.query(
        `UPDATE "${table}" SET extension = '` +
          legacyHotel +
          `' WHERE extension = 'HOTEL'`,
      );
      await queryRunner.query(
        `UPDATE "${table}" SET extension = '` +
          legacyOffice +
          `' WHERE extension = 'OFFICE'`,
      );
    }
  }
}
