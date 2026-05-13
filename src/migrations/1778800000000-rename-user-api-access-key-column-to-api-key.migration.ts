import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Tenant DB: User API key column.
 * Property was briefly `apiAccessKey` (→ snake `api_access_key`); canonical name is `api_key` (`apiKey`).
 */
export class RenameUserApiAccessKeyColumnToApiKey1778800000000
  implements MigrationInterface
{
  name = 'RenameUserApiAccessKeyColumnToApiKey1778800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('user'))) return;

    const hasWrong = await queryRunner.hasColumn('user', 'api_access_key');
    const hasRight = await queryRunner.hasColumn('user', 'api_key');
    if (hasWrong && !hasRight) {
      await queryRunner.renameColumn('user', 'api_access_key', 'api_key');
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('user'))) return;

    const hasWrong = await queryRunner.hasColumn('user', 'api_access_key');
    const hasRight = await queryRunner.hasColumn('user', 'api_key');
    if (hasRight && !hasWrong) {
      await queryRunner.renameColumn('user', 'api_key', 'api_access_key');
    }
  }
}
