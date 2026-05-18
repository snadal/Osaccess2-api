import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class RoleRightsReplaceBooleanColumns1779400000000
  implements MigrationInterface
{
  name = 'RoleRightsReplaceBooleanColumns1779400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "role" ADD "rights" jsonb NOT NULL DEFAULT '[]'`,
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_role_rights_gin" ON "role" USING GIN ("rights")`,
    );

    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "staff_member_edit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "staff_member_create"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "staff_member_delete"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "staff_member_list"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "access_profile_edit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "access_profile_create"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "access_profile_delete"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" DROP COLUMN "access_profile_list"`,
    );
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "hotel_edit"`);
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "hotel_create"`);
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "hotel_delete"`);
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "hotel_list"`);
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "opening_list"`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "role" DROP COLUMN "rights"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_role_rights_gin"`);

    await queryRunner.query(
      `ALTER TABLE "role" ADD "staff_member_edit" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "staff_member_create" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "staff_member_delete" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "staff_member_list" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "access_profile_edit" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "access_profile_create" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "access_profile_delete" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "access_profile_list" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "hotel_edit" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "hotel_create" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "hotel_delete" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "hotel_list" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "role" ADD "opening_list" boolean NOT NULL DEFAULT false`,
    );
  }
}
