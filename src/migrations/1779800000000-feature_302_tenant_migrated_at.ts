import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class Feature302TenantMigratedAt1779800000000
  implements MigrationInterface
{
  name = 'Feature302TenantMigratedAt1779800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "migrated_at" TIMESTAMP WITH TIME ZONE`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "migrated_at"`,
    );
  }
}
