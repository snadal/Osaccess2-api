import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { CreateKeyDto } from './create-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) {}

  async execute(
    createKeyDto: CreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    // INPUT DESTRUCTURING

    const { methodId, lockSlotId, value, externalId, raw } = createKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      methodId,
      lockSlotId,
    });

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // RELATIONS VALIDATION

    let method: Method = null;
    let lockSlot: LockSlot = null;

    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse.data;

      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error('POST /keys', error.message, error.stack);
      throw new BadRequestException('Invalid methodId or lockSlotId.');
    }

    if (!method || !lockSlot) {
      throw new BadRequestException('Invalid methodId or lockSlotId.');
    }

    if (
      !method.isActive ||
      !method.permission.isActive ||
      !lockSlot.isActive ||
      !lockSlot.lock.isActive ||
      !lockSlot.lock.externalId
    ) {
      throw new BadRequestException(
        'Permission, method, lockSlot or lock are not valid.',
      );
    }

    // CREATE MODEL

    const createdKeyModel = keyRepository.create({
      methodId,
      lockSlotId,
      method,
      lockSlot,
      type: method.type,
      validFrom: method.validFrom,
      validTo: method.validTo,
      attempts: 1,
    });

    // SAVE NEW MODEL TO DATABASE

    let savedKey = await RepositoryUtils.save({
      repository: keyRepository,
      entity: createdKeyModel,
      operation: 'creating',
      logger: this.logger,
    });

    // SET KEY VALUE AND RESULT

    // Note: PASSCODE logic has been moved to POST /method/:id/passcode endpoint
    // MIFARE_CLASSIC keys are created with value from the DTO or raw data

    if (method.type === METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC) {
      if (value) {
        savedKey.value = value;
        savedKey.isRecorded = false; // Will be updated by IC card creation
        if (externalId) {
          savedKey.externalId = externalId;
        }
        if (raw) {
          savedKey.raw = raw;
        }
        savedKey = await RepositoryUtils.save({
          repository: keyRepository,
          entity: savedKey,
          operation: 'updating',
          logger: this.logger,
        });
      }
    } else if (method.type === METHOD_ENTITY_TYPE_ENUM.PASSCODE) {
      throw new BadRequestException(
        'Passcode keys should be created through POST /method/:id/passcode endpoint.',
      );
    } else {
      throw new BadRequestException(
        `Method type ${method.type} not supported.`,
      );
    }

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete savedKey.raw;

    // RESPONSE

    return { data: savedKey };
  }
}
