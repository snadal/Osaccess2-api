import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Tenant DB: drop `*management*` column names on `settings` and `role`.
 * Maps legacy snake_case (from explicit camelCase `name:` + SnakeNamingStrategy)
 * to the names implied by current entity properties.
 *
 * Idempotent: only renames when the old column exists and the target does not.
 */
export class RenameManagementColumnsToExtensionNames1778600000000
  implements MigrationInterface
{
  name = 'RenameManagementColumnsToExtensionNames1778600000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_staff_management_extension',
      'has_staff_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_hotel_management_extension',
      'has_hotel_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_office_management_extension',
      'has_office_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_management_check_in_default_reservation_days',
      'hotel_check_in_default_reservation_days',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_management_check_in_default_reservation_check_in_time',
      'hotel_check_in_default_reservation_check_in_time',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_management_check_in_default_reservation_check_out_time',
      'hotel_check_in_default_reservation_check_out_time',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_management_check_in_show_passcodes_after_generate',
      'hotel_check_in_show_passcodes_after_generate',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_management_check_in_guest_digits_for_passcode',
      'hotel_check_in_guest_digits_for_passcode',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'staff_management_member_digits_for_passcode',
      'staff_member_digits_for_passcode',
    );

    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_management_edit',
      'hotel_edit',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_management_create',
      'hotel_create',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_management_delete',
      'hotel_delete',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_management_list',
      'hotel_list',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_staff_extension',
      'has_staff_management_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_hotel_extension',
      'has_hotel_management_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'has_office_extension',
      'has_office_management_extension',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_check_in_default_reservation_days',
      'hotel_management_check_in_default_reservation_days',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_check_in_default_reservation_check_in_time',
      'hotel_management_check_in_default_reservation_check_in_time',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_check_in_default_reservation_check_out_time',
      'hotel_management_check_in_default_reservation_check_out_time',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_check_in_show_passcodes_after_generate',
      'hotel_management_check_in_show_passcodes_after_generate',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'hotel_check_in_guest_digits_for_passcode',
      'hotel_management_check_in_guest_digits_for_passcode',
    );
    await renameColumnIfExists(
      queryRunner,
      'settings',
      'staff_member_digits_for_passcode',
      'staff_management_member_digits_for_passcode',
    );

    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_edit',
      'hotel_management_edit',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_create',
      'hotel_management_create',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_delete',
      'hotel_management_delete',
    );
    await renameColumnIfExists(
      queryRunner,
      'role',
      'hotel_list',
      'hotel_management_list',
    );
  }
}

async function renameColumnIfExists(
  queryRunner: QueryRunner,
  table: string,
  from: string,
  to: string,
): Promise<void> {
  const hasTable = await queryRunner.hasTable(table);
  if (!hasTable) return;

  const rows: { exists: string }[] = await queryRunner.query(
    `
    SELECT 1::text AS exists
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = $1
      AND column_name = $2
    `,
    [table, from],
  );
  const rowsTarget: { exists: string }[] = await queryRunner.query(
    `
    SELECT 1::text AS exists
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = $1
      AND column_name = $2
    `,
    [table, to],
  );

  if (rows.length > 0 && rowsTarget.length === 0) {
    await queryRunner.query(
      `ALTER TABLE "${table}" RENAME COLUMN "${from}" TO "${to}"`,
    );
  }
}
