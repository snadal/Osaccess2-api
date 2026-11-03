import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Two simultaneous posts of the same edge event both pass the
 * read-then-insert check. The key `edge:<tipo>:<roomCode>:<fecha>:<recordedAt>`
 * has to be unique. Other reservation codes stay nullable and can repeat.
 * Name shared with `EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX`.
 */
const EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX = 'UQ_access_policies_edge_code';

export class EdgeAccessPolicyCodeUnique1780300000000
  implements MigrationInterface
{
  name = 'EdgeAccessPolicyCodeUnique1780300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "${EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX}" ON "access_policies" ("code") WHERE "code" LIKE 'edge:%'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "${EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX}"`,
    );
  }
}
