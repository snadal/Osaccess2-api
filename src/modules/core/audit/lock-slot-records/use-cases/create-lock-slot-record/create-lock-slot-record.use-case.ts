import { Injectable, Scope } from '@nestjs/common';
import { LOCK_RECORDS_TYPE_ENUM } from 'src/lib/constants/lock-records-type-enum.constant';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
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
import { CreateLockSlotRecordDto } from './create-lock-slot-record.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateLockSlotRecordUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    createLockSlotRecordDto: CreateLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    // INPUT DESTRUCTURING

    const {
      lockId,
      serverDate,
      lockDate,
      recordType,
      success,
      keyboardPwd,
      username,
    } = createLockSlotRecordDto;

    // INPUT VALIDATION

    // Determine record type and accessKey type based on record type
    // Use LOCK_RECORDS_TYPE_ENUM to map recordType to type string
    const lockSlotRecordType =
      LOCK_RECORDS_TYPE_ENUM[
        recordType as keyof typeof LOCK_RECORDS_TYPE_ENUM
      ] || 'Unknown';

    // Determine accessKey type based on record type
    let lockSlotRecordkeyType = null;

    switch (recordType) {
      case 3:
      case 12:
      case 128:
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
      // Fingerprint and wristband are not in ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM
      // They will remain null and won't be linked to a accessKey
      default:
        break;
    }

    // REPOSITORY

    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    // GET LOCK BY EXTERNAL ID

    let lock: Lock | null = null;

    try {
      const lockResponse = await this.getLockUseCase.execute({
        externalId: lockId,
        include: [LOCK_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      });
      lock = lockResponse.data;
    } catch {
      // Lock not found, continue without it
    }

    // GET ACCESS_KEY BY TYPE AND VALUE

    let key: AccessKey | null = null;

    if (lockSlotRecordkeyType && keyboardPwd) {
      const pinCodeTypes = [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ];

      const typesToSearch =
        lockSlotRecordkeyType ===
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE
          ? pinCodeTypes
          : [lockSlotRecordkeyType];

      for (const keyType of typesToSearch) {
        try {
          const keyResponse = await this.getAccessKeyUseCase.execute({
            type: keyType,
            value: keyboardPwd,
          });
          key = keyResponse.data;
          lockSlotRecordkeyType = keyType;
          break;
        } catch {
          // Try next pin code type or continue without key
        }
      }
    }

    // GET USER BY omnilockUsername USING USERNAME
    // Process username: Omnilock username arrives prefixed (e.g., "omnioparj_danielbarreto")
    // Extract the part after the first underscore
    const processedUsername = username
      ? username.split('_').slice(1).join('_') || username
      : null;

    let user: User | null = null;

    // Search user by omnilockUsername for GATEWAY_UNLOCK record types (3, 12, 128)
    if (
      processedUsername &&
      (recordType === 3 || recordType === 12 || recordType === 128)
    ) {
      try {
        const userResponse = await this.getUserUseCase.execute({
          omnilockUsername: processedUsername,
        });
        user = userResponse.data;
      } catch {
        // User not found, continue without it (log as warning, not error)
        this.logger.warn(
          'POST /lock-slot-records',
          `User not found by omnilockUsername '${processedUsername}' for lock ${lockId} and record type ${recordType}. Continuing without user relation.`,
        );
      }
    }

    // CREATE MODEL

    const externalId = [
      lockId,
      new Date(lockDate).getTime(), // Save in Timestamp
      recordType,
    ].join(':');

    const createdLockSlotRecordModel = lockSlotRecordRepository.create({
      externalId,
      lockExternalId: lockId,
      serverDate: serverDate ? new Date(serverDate) : new Date(),
      lockDate: lockDate ? new Date(lockDate) : new Date(),
      type: lockSlotRecordType,
      isSuccess: success === 1,
      keyType: lockSlotRecordkeyType,
      // If accessKeyboardPwd is 0, set null.
      keyValue: keyboardPwd ? (keyboardPwd === '0' ? null : keyboardPwd) : null,
      // Omnilock username arrives prefixed (e.g., "omnioparj_danielbarreto"); keep the segment after the first underscore.
      username: processedUsername,
      raw: createLockSlotRecordDto,
      lockSlot: lock?.lockSlot || null,
      key: key || null,
      user: user || null,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedLockSlotRecord = await RepositoryUtils.save({
      repository: lockSlotRecordRepository,
      entity: createdLockSlotRecordModel,
      operation: 'creating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete savedLockSlotRecord.raw;

    // RESPONSE

    return { data: savedLockSlotRecord };
  }
}
