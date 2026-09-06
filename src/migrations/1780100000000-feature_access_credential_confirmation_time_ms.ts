import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Accept → persist duration on access_credential (confirmationTimeMs).
 */
export class FeatureAccessCredentialConfirmationTimeMs1780100000000
  implements MigrationInterface
{
  name = 'FeatureAccessCredentialConfirmationTimeMs1780100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "access_credential" ADD COLUMN IF NOT EXISTS "confirmation_time_ms" integer`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "access_credential" DROP COLUMN IF EXISTS "confirmation_time_ms"`,
    );
  }
}
