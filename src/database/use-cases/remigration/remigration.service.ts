import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ROLE_NAMES } from 'src/modules/core/iam/roles/entities/roles.entity';
import { DataSource, EntityManager } from 'typeorm';

const MASTER_ACCESS_PROFILE_NAME = 'Master Access';

/** Safety net: hotel Root is almost always id=1 after initialize. */
const ROOT_USER_FALLBACK_ID = 1;

/**
 * Resets a tenant DB to an empty-infra state (like a fresh migrated tenant):
 * - Truncates buildings/spaces/locks/credentials/policies/etc.
 * - Keeps only Root user (Admin and others are removed)
 * - Keeps empty "Master Access" profile, roles, settings; ensures seed card reader after wipe
 */
@Injectable()
export class RemigrationService {
  private readonly logger = new Logger(RemigrationService.name);

  async resetTenantData(dataSource: DataSource): Promise<void> {
    this.logger.warn('Starting tenant remigration data reset.');

    await dataSource.transaction(async manager => {
      // user.access_scheduler_id FK would make TRUNCATE access_scheduler CASCADE
      // wipe "user" even when columns are NULL — detach first, then DELETE schedulers.
      await manager.query(`
        UPDATE "user"
        SET access_scheduler_id = NULL,
            access_profile_id = NULL
        WHERE access_scheduler_id IS NOT NULL
           OR access_profile_id IS NOT NULL
      `);

      await manager.query(`DELETE FROM access_scheduler`);

      // CASCADE OK for infra join tables; access_scheduler excluded so "user" is safe
      // (user FK → access_scheduler is what made CASCADE wipe Root before).
      await manager.query(`
        TRUNCATE TABLE
          access_provisioning_task,
          lock_slot_record,
          access_key,
          join_access_access_credential_zone,
          join_access_access_credential_floor,
          join_access_access_credential_space,
          join_access_access_credential_sub_space,
          join_access_access_profile_zone,
          join_access_access_profile_floor,
          join_access_access_profile_space,
          join_access_access_profile_sub_space,
          join_access_policy_zone,
          join_access_policy_floor,
          join_access_policy_space,
          join_access_policy_sub_space,
          join_space_group_space,
          join_space_tag_space,
          access_credential,
          access_policy,
          lock_slot,
          "lock",
          gateway,
          sub_space,
          space,
          floor,
          building,
          space_group,
          space_tag
        RESTART IDENTITY CASCADE
      `);

      await this.removeNonRootUsers(manager);

      await this.resetUserIdSequence(manager);

      await manager.query(
        `
        DELETE FROM access_profile
        WHERE name <> $1
      `,
        [MASTER_ACCESS_PROFILE_NAME],
      );
    });

    this.logger.log(
      'Tenant remigration data reset completed (infra wiped; only Root + empty Master Access kept; card reader ensured separately).',
    );
  }

  /**
   * Keep Root forever: role name Root OR user id = 1. Never wipe the hotel Root.
   */
  async removeNonRootUsers(
    executor: DataSource | EntityManager,
  ): Promise<void> {
    const keepersBefore = await this.countRootKeepers(executor);
    if (keepersBefore === 0) {
      throw new InternalServerErrorException(
        'Remigration aborted: no Root user to keep (role Root or id=1). Refusing to delete users.',
      );
    }

    await executor.query(
      `
      UPDATE http_log
      SET user_id = NULL
      WHERE user_id IS NOT NULL
        AND user_id NOT IN (
          SELECT keepers.id
          FROM (
            SELECT u.id
            FROM "user" u
            LEFT JOIN role r ON r.id = u.role_id
            WHERE r.name = $1 OR u.id = $2
          ) keepers
        )
    `,
      [ROLE_NAMES.ROOT, ROOT_USER_FALLBACK_ID],
    );

    await executor.query(
      `
      DELETE FROM "user"
      WHERE id NOT IN (
        SELECT keepers.id
        FROM (
          SELECT u.id
          FROM "user" u
          LEFT JOIN role r ON r.id = u.role_id
          WHERE r.name = $1 OR u.id = $2
        ) keepers
      )
    `,
      [ROLE_NAMES.ROOT, ROOT_USER_FALLBACK_ID],
    );

    const keepersAfter = await this.countRootKeepers(executor);
    if (keepersAfter === 0) {
      throw new InternalServerErrorException(
        'Remigration aborted: Root user was lost after delete. Transaction will roll back.',
      );
    }

    this.logger.log(
      `Non-Root users removed; Root preserved (keepers=${keepersAfter}, role=${ROLE_NAMES.ROOT} OR id=${ROOT_USER_FALLBACK_ID}).`,
    );
  }

  /**
   * After deleting staff users, align the serial so the next insert is MAX(id)+1
   * (typically id=2 right after Root id=1).
   */
  private async resetUserIdSequence(
    executor: DataSource | EntityManager,
  ): Promise<void> {
    await executor.query(`
      SELECT setval(
        pg_get_serial_sequence('"user"', 'id'),
        COALESCE((SELECT MAX(id) FROM "user"), 1),
        true
      )
    `);

    this.logger.log(
      'User id sequence reset after remigration (next staff user gets MAX(id)+1).',
    );
  }

  private async countRootKeepers(
    executor: DataSource | EntityManager,
  ): Promise<number> {
    const rows: Array<{ count: string | number }> = await executor.query(
      `
      SELECT COUNT(*)::int AS count
      FROM "user" u
      LEFT JOIN role r ON r.id = u.role_id
      WHERE r.name = $1 OR u.id = $2
    `,
      [ROLE_NAMES.ROOT, ROOT_USER_FALLBACK_ID],
    );
    return Number(rows?.[0]?.count ?? 0);
  }
}
