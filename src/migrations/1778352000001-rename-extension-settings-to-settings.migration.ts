import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tenant DB: legacy table `extension_settings` → `settings`.
 * Idempotent so it is safe across mixed-state tenants.
 */
export class RenameExtensionSettingsToSettings1778352000001
  implements MigrationInterface
{
  name = 'RenameExtensionSettingsToSettings1778352000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    const extensionSettingsExists = await queryRunner.hasTable(
      'extension_settings',
    );
    const settingsExists = await queryRunner.hasTable('settings');

    if (extensionSettingsExists && !settingsExists) {
      await queryRunner.renameTable('extension_settings', 'settings');
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const extensionSettingsExists = await queryRunner.hasTable(
      'extension_settings',
    );
    const settingsExists = await queryRunner.hasTable('settings');

    if (settingsExists && !extensionSettingsExists) {
      await queryRunner.renameTable('settings', 'extension_settings');
    }
  }
}
