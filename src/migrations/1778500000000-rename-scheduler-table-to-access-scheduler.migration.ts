import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Tenant DB: align `scheduler` with other core/access tables (`access_*`).
 * Renames table only when legacy `scheduler` exists and `access_scheduler` does not.
 */
export class RenameSchedulerTableToAccessScheduler1778500000000
  implements MigrationInterface
{
  name = 'RenameSchedulerTableToAccessScheduler1778500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const hasOld = await queryRunner.hasTable('scheduler');
    const hasNew = await queryRunner.hasTable('access_scheduler');
    if (hasOld && !hasNew) {
      await queryRunner.renameTable('scheduler', 'access_scheduler');
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const hasNew = await queryRunner.hasTable('access_scheduler');
    const hasOld = await queryRunner.hasTable('scheduler');
    if (hasNew && !hasOld) {
      await queryRunner.renameTable('access_scheduler', 'scheduler');
    }
  }
}
