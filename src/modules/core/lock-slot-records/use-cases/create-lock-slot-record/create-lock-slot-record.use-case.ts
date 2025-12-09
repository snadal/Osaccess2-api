import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  LOCK_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { LOCK_RECORDS_TYPE_ENUM } from 'src/lib/constants/lock-records-type-enum.constant';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { GetLockUseCase } from 'src/modules/core/locks/use-cases/get-lock/get-lock.use-case';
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
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getKeyUseCase: GetKeyUseCase,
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

    // Determine record type and key type based on record type
    // Use LOCK_RECORDS_TYPE_ENUM to map recordType to type string
    const lockSlotRecordType =
      LOCK_RECORDS_TYPE_ENUM[
        recordType as keyof typeof LOCK_RECORDS_TYPE_ENUM
      ] || 'Unknown';

    // Determine key type based on record type
    let lockSlotRecordkeyType = null;

    switch (recordType) {
      case 3:
      case 12:
      case 128:
        lockSlotRecordkeyType = METHOD_ENTITY_TYPE_ENUM.GATEWAY_UNLOCK;
        break;
      case 4:
      case 104:
      case 112:
      case 138:
        lockSlotRecordkeyType = METHOD_ENTITY_TYPE_ENUM.PASSCODE;
        break;
      case 7:
      case 117:
      case 139:
        lockSlotRecordkeyType = METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC;
        break;
      // Fingerprint and wristband are not in METHOD_ENTITY_TYPE_ENUM
      // They will remain null and won't be linked to a key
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

    // GET KEY BY TYPE AND VALUE

    let key: Key | null = null;

    if (lockSlotRecordkeyType && keyboardPwd) {
      try {
        const keyResponse = await this.getKeyUseCase.execute({
          type: lockSlotRecordkeyType,
          value: keyboardPwd,
        });
        key = keyResponse.data;
      } catch {
        // Key not found, continue without it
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
      keyValue: keyboardPwd,
      raw: createLockSlotRecordDto,
      lockSlot: lock?.lockSlot || null,
      key: key || null,
      // Omnilock username arrives prefixed (e.g., "omnioparj_danielbarreto"); keep the segment after the first underscore.
      username: username
        ? username.split('_').slice(1).join('_') || username
        : null,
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
