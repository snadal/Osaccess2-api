import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class AddStaffSchedulersExtensionSettings1779200000000
  implements MigrationInterface
{
  name = 'AddStaffSchedulersExtensionSettings1779200000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD "has_staff_schedulers_extension" boolean NOT NULL DEFAULT true`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN "has_staff_schedulers_extension"`,
    );
  }
}
