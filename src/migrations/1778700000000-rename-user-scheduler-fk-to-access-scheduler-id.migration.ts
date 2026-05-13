import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Tenant DB: `user` FK column for access schedulers.
 * Legacy snake_case from old `@JoinColumn({ name: 'schedulerId' })` was `scheduler_id`.
 * TypeORM default for relation `accessScheduler` + SnakeNamingStrategy is `access_scheduler_id`.
 */
export class RenameUserSchedulerFkToAccessSchedulerId1778700000000
  implements MigrationInterface
{
  name = 'RenameUserSchedulerFkToAccessSchedulerId1778700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('user'))) return;

    const hasOld = await queryRunner.hasColumn('user', 'scheduler_id');
    const hasNew = await queryRunner.hasColumn('user', 'access_scheduler_id');
    if (hasOld && !hasNew) {
      await queryRunner.renameColumn(
        'user',
        'scheduler_id',
        'access_scheduler_id',
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('user'))) return;

    const hasOld = await queryRunner.hasColumn('user', 'scheduler_id');
    const hasNew = await queryRunner.hasColumn('user', 'access_scheduler_id');
    if (hasNew && !hasOld) {
      await queryRunner.renameColumn(
        'user',
        'access_scheduler_id',
        'scheduler_id',
      );
    }
  }
}
