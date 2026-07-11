import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class AddTenantUseQueues1779600000000 implements MigrationInterface {
  name = 'AddTenantUseQueues1779600000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "use_queues" boolean NOT NULL DEFAULT false`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tenant" DROP COLUMN "use_queues"`);
  }
}
