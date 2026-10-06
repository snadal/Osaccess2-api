import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Same flag as OSAccess 1 `useCardOSAccess3GenerateSectorDataV2`.
 * Off by default: card payloads do not include startDate.
 */
export class Feature650CardOsaccess3SectorDataV21780200000000
  implements MigrationInterface
{
  name = 'Feature650CardOsaccess3SectorDataV21780200000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "use_card_osaccess3_generate_sector_data_v2" boolean NOT NULL DEFAULT false`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "use_card_osaccess3_generate_sector_data_v2"`,
    );
  }
}
