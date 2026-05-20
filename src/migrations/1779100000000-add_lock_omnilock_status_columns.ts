import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class AddLockOmnilockStatusColumns1779100000000
  implements MigrationInterface
{
  name = 'AddLockOmnilockStatusColumns1779100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "battery" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "battery_updated_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi_updated_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi_last_signal_at" TIMESTAMP WITH TIME ZONE`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN "best_rssi_last_signal_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN "best_rssi_updated_at"`,
    );
    await queryRunner.query(`ALTER TABLE "lock" DROP COLUMN "best_rssi"`);
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN "battery_updated_at"`,
    );
    await queryRunner.query(`ALTER TABLE "lock" DROP COLUMN "battery"`);
  }
}
