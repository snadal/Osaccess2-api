import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class DeviceOmnilockRawCoverage1779300000000
  implements MigrationInterface
{
  name = 'DeviceOmnilockRawCoverage1779300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "gateway" ADD COLUMN IF NOT EXISTS "is_online" boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" ADD COLUMN IF NOT EXISTS "last_online_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" ADD COLUMN IF NOT EXISTS "raw_lock_coverage" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" ADD COLUMN IF NOT EXISTS "raw_lock_coverage_updated_at" TIMESTAMP WITH TIME ZONE`,
    );

    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "raw_gateway_coverage" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "raw_gateway_coverage_updated_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "last_online_at" TIMESTAMP WITH TIME ZONE`,
    );

    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "best_rssi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "best_rssi_updated_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "best_rssi_last_signal_at"`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi_updated_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" ADD COLUMN IF NOT EXISTS "best_rssi_last_signal_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "last_online_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "raw_gateway_coverage_updated_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock" DROP COLUMN IF EXISTS "raw_gateway_coverage"`,
    );

    await queryRunner.query(
      `ALTER TABLE "gateway" DROP COLUMN IF EXISTS "raw_lock_coverage_updated_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" DROP COLUMN IF EXISTS "raw_lock_coverage"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" DROP COLUMN IF EXISTS "last_online_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gateway" DROP COLUMN IF EXISTS "is_online"`,
    );
  }
}
