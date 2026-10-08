import { Injectable, Scope } from '@nestjs/common';
import { LOCK_RECORDS_TYPE_ENUM } from 'src/lib/constants/lock-records-type-enum.constant';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import {
  ACCESS_KEY_ENTITY_INCLUDE_ENUM,
  AccessKey,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { LookupAccessKeyByCardUidService } from 'src/modules/core/access/access-keys/shared/lookup-access-key-by-card-uid.service';
import { GetAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/get-access-key/get-access-key.use-case';
import {
  Lock,
  LOCK_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { GetLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { buildLockSlotRecordExternalId } from '../../utils/build-lock-slot-record-external-id.util';
import { CreateLockSlotRecordDto } from './create-lock-slot-record.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateLockSlotRecordUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
    private readonly lookupAccessKeyByCardUidService: LookupAccessKeyByCardUidService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    createLockSlotRecordDto: CreateLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    const {
      lockId,
      serverDate,
      lockDate,
      recordType,
      success,
      keyboardPwd,
      username,
    } = createLockSlotRecordDto;

    const lockSlotRecordType =
      LOCK_RECORDS_TYPE_ENUM[
        recordType as keyof typeof LOCK_RECORDS_TYPE_ENUM
      ] || 'Unknown';

    let lockSlotRecordkeyType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM | null = null;

    switch (recordType) {
      case 1:
      case 3:
      case 12:
      case 128:
      case 141:
        lockSlotRecordkeyType = ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY;
        break;
      case 4:
      case 104:
      case 112:
      case 138:
        lockSlotRecordkeyType =
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE;
        break;
      case 7:
      case 117:
      case 139:
        lockSlotRecordkeyType =
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE;
        break;
      // Fingerprint / wristband are not in ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM
      default:
        break;
    }

    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    const lock = await this.resolveLock(lockId);
    const key = await this.resolveAccessKey(lockSlotRecordkeyType, keyboardPwd);
    if (key?.type) {
      lockSlotRecordkeyType = key.type;
    }

    // Omnilock username is often prefixed (e.g. "omnioparj_danielbarreto")
    const processedUsername = username
      ? username.split('_').slice(1).join('_') || username
      : null;

    let user = await this.resolveUser(processedUsername, recordType);
    if (!user && key) {
      user = this.resolveUserFromAccessKey(key);
    }

    const externalId = buildLockSlotRecordExternalId({
      lockId,
      lockDate,
      recordType,
    });

    const existing = await lockSlotRecordRepository.findOne({
      where: { externalId },
      relations: ['lockSlot', 'key', 'user'],
    });
    if (existing) {
      const enriched = await this.enrichExistingRecord({
        existing,
        repository: lockSlotRecordRepository,
        lock,
        key,
        user,
        processedUsername,
        lockSlotRecordkeyType,
        keyboardPwd,
      });
      delete enriched.raw;
      return { data: enriched };
    }

    const createdLockSlotRecordModel = lockSlotRecordRepository.create({
      externalId,
      lockExternalId: lockId,
      serverDate: serverDate ? new Date(serverDate) : new Date(),
      lockDate: lockDate ? new Date(lockDate) : new Date(),
      type: lockSlotRecordType,
      isSuccess: success === 1,
      keyType: lockSlotRecordkeyType,
      keyValue: keyboardPwd ? (keyboardPwd === '0' ? null : keyboardPwd) : null,
      username: processedUsername,
      raw: createLockSlotRecordDto,
      lockSlot: lock?.lockSlot || null,
      key: key || null,
      user: user || null,
    });

    if (!lock?.lockSlot) {
      this.logger.debug(
        'CreateLockSlotRecordUseCase',
        `No lockSlot linked for Omnilock lockId ${lockId}` +
          (lock
            ? ` (local lock ${lock.id} has no slot)`
            : ' (local lock not found)') +
          '.',
      );
    }
    if (!user) {
      this.logger.debug(
        'CreateLockSlotRecordUseCase',
        `No user resolved for lock ${lockId} recordType ${recordType}` +
          (processedUsername
            ? ` username="${processedUsername}"`
            : ' (no username)') +
          (keyboardPwd ? ' (access-key lookup used when applicable)' : '') +
          '.',
      );
    }

    const savedLockSlotRecord = await RepositoryUtils.save({
      repository: lockSlotRecordRepository,
      entity: createdLockSlotRecordModel,
      operation: 'creating',
      logger: this.logger,
    });

    delete savedLockSlotRecord.raw;

    return { data: savedLockSlotRecord };
  }

  private async resolveLock(omnilockLockId: number): Promise<Lock | null> {
    try {
      // Lock.externalId is stored as string; GetLockDto accepts number — pass numeric id.
      const lockResponse = await this.getLockUseCase.execute({
        externalId: Number(omnilockLockId),
        include: [LOCK_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      });
      return lockResponse.data;
    } catch {
      this.logger.debug(
        'CreateLockSlotRecordUseCase',
        `Local lock not found for Omnilock externalId ${omnilockLockId}.`,
      );
      return null;
    }
  }

  private async resolveAccessKey(
    keyType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM | null,
    keyboardPwd?: string,
  ): Promise<AccessKey | null> {
    if (!keyType || !keyboardPwd || keyboardPwd === '0') {
      return null;
    }

    if (keyType === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      // Lock history reports the 4-byte UID. Stored DESFire / Ultralight AES
      // values stay at 7 bytes; lookup reduces them (AF170).
      return this.lookupAccessKeyByCardUidService.findByCardUid({
        cardUid: keyboardPwd,
      });
    }

    const pinCodeTypes = [
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    ];

    const typesToSearch =
      keyType === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE
        ? pinCodeTypes
        : [keyType];

    for (const type of typesToSearch) {
      try {
        const keyResponse = await this.getAccessKeyUseCase.execute({
          type,
          value: keyboardPwd,
          includeRelations: [ACCESS_KEY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIAL],
        });
        return keyResponse.data;
      } catch {
        // Try next type
      }
    }

    return null;
  }

  private async resolveUser(
    processedUsername: string | null,
    recordType: number,
  ): Promise<User | null> {
    if (!processedUsername) {
      return null;
    }

    try {
      const userResponse = await this.getUserUseCase.execute({
        omnilockUsername: processedUsername,
      });
      return userResponse.data;
    } catch {
      this.logger.debug(
        'CreateLockSlotRecordUseCase',
        `User not found by omnilockUsername "${processedUsername}" (recordType ${recordType}).`,
      );
      return null;
    }
  }

  /**
   * Best-effort: credential policy owner when the opening matched an access key.
   * GetAccessKey currently loads `accessCredential` only (no nested policy/owner),
   * so this usually returns null until nested includes are available.
   */
  private resolveUserFromAccessKey(key: AccessKey): User | null {
    const owner = key.accessCredential?.accessPolicy?.owner;
    return owner ?? null;
  }

  /**
   * Idempotent re-sync path: fill missing lockSlot / key / user when we can
   * resolve them now (records created before the lock was linked, etc.).
   */
  private async enrichExistingRecord(params: {
    existing: LockSlotRecord;
    repository: Repository<LockSlotRecord>;
    lock: Lock | null;
    key: AccessKey | null;
    user: User | null;
    processedUsername: string | null;
    lockSlotRecordkeyType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM | null;
    keyboardPwd?: string;
  }): Promise<LockSlotRecord> {
    const { existing, repository, lock, key, user, processedUsername } = params;
    let dirty = false;

    if (!existing.lockSlot && lock?.lockSlot) {
      existing.lockSlot = lock.lockSlot;
      dirty = true;
    }

    if (!existing.key && key) {
      existing.key = key;
      if (!existing.keyType && key.type) {
        existing.keyType = key.type;
      }
      dirty = true;
    }

    if (!existing.user && user) {
      existing.user = user;
      dirty = true;
    }

    if (!existing.username && processedUsername) {
      existing.username = processedUsername;
      dirty = true;
    }

    if (!dirty) {
      return existing;
    }

    this.logger.debug(
      'CreateLockSlotRecordUseCase',
      `Backfilling relations on existing lock-slot-record ${existing.id} (externalId ${existing.externalId}).`,
    );

    return RepositoryUtils.save({
      repository,
      entity: existing,
      operation: 'updating',
      logger: this.logger,
    });
  }
}
