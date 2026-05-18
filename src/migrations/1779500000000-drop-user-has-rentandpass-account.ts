import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class DropUserHasRentandpassAccount1779500000000
  implements MigrationInterface
{
  name = 'DropUserHasRentandpassAccount1779500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" DROP COLUMN "has_rentandpass_account"`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" ADD "has_rentandpass_account" boolean NOT NULL DEFAULT false`,
    );
  }
}
