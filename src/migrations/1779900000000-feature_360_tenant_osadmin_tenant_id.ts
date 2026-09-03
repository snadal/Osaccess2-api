import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class Feature360TenantOsadminTenantId1779900000000
  implements MigrationInterface
{
  name = 'Feature360TenantOsadminTenantId1779900000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "osadmin_tenant_id" integer`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "osadmin_tenant_id"`,
    );
  }
}
