import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class AddLockSlotIsSecurityDevice1779200000000
  implements MigrationInterface
{
  name = 'AddLockSlotIsSecurityDevice1779200000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lock_slot" ADD COLUMN IF NOT EXISTS "is_security_device" boolean NOT NULL DEFAULT false`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "lock_slot" DROP COLUMN "is_security_device"`,
    );
  }
}
