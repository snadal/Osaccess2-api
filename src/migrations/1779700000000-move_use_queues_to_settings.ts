import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class MoveUseQueuesToSettings1779700000000 implements MigrationInterface {
  name = 'MoveUseQueuesToSettings1779700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "use_queues" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`
      UPDATE "settings" s
      SET "use_queues" = COALESCE(
        (SELECT t."use_queues" FROM "tenant" t ORDER BY t."id" ASC LIMIT 1),
        false
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN IF EXISTS "use_queues"`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD COLUMN IF NOT EXISTS "use_queues" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`
      UPDATE "tenant" t
      SET "use_queues" = COALESCE(
        (SELECT s."use_queues" FROM "settings" s ORDER BY s."id" ASC LIMIT 1),
        false
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "use_queues"`,
    );
  }
}
