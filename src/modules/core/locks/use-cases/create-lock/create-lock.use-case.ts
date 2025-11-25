import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateLockDto } from './create-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
    private readonly getOmnilockLockDetailUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  async execute(createLockDto: CreateLockDto): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const {
      lockSlotId,
      data,
      shouldOverride = false,
      manualExternalId,
    } = createLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      lockSlotId,
    });

    if (!data && !manualExternalId) {
      throw new UnprocessableEntityException(
        'Missing required fields. Please provide data or manualExternalId.',
      );
    }

    // RELATIONS VALIDATION

    let lockSlot: LockSlot = null;

    try {
      const response = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeNestedParents: true,
      });
      lockSlot = response.data;
      this.logger.info(
        'POST /locks',
        `Lock slot found: ${JSON.stringify(lockSlot)}`,
      );
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /locks', error.message);
      }
    }
    if (!lockSlot) {
      throw new UnprocessableEntityException(
        'LockSlot are required to create a Lock.',
      );
    }

    // CONFLICT VALIDATION
    if (lockSlot.lock && !shouldOverride) {
      throw new ConflictException(
        `LockSlot with id ${lockSlotId} is already assigned to another Lock.`,
      );
    }

    // NAMING

    let alias: string | null = null;

    //[Space.type] [Space.code] (id: [Space.id]) - [SubSpace.name] (id: [SubSpace.id]) - [LockSlot.name] (id: [LockSlot.id])
    alias = `${lockSlot.subSpace.space.type} ${lockSlot.subSpace.space.code} (id: ${lockSlot.subSpace.space.id}) - ${lockSlot.subSpace.name} (id: ${lockSlot.subSpace.id}) - ${lockSlot.name} (id: ${lockSlot.id})`;

    // POST OMNILLOCK LOCK INITIALIZE

    let externalId = null;

    if (manualExternalId) {
      externalId = manualExternalId;
    } else {
      try {
        const response = await this.postOmnilockLockInitializeUseCase.execute({
          data,
          alias,
        });

        externalId = response.data.lockId;
      } catch (error) {
        this.logger.warn('POST /locks', error.message);
      }
    }
    if (!externalId) {
      throw new UnprocessableEntityException(
        `Failed to initialize lock on Omnilock.`,
      );
    }

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // CREATE MODEL

    const createdLockModel = lockRepository.create(createLockDto);

    createdLockModel.lockSlot = lockSlot;
    createdLockModel.externalId = externalId;
    // All decoded data is stored in the lock. Or call the omnilock lock details.

    let lockDetails: any = null;

    try {
      const response = await this.getOmnilockLockDetailUseCase.execute({
        ID: externalId,
      });
      lockDetails = response.data;
      this.logger.info(
        'POST /locks',
        `Lock details received: ${JSON.stringify(lockDetails)}`,
      );
    } catch (error) {
      this.logger.warn('POST /locks', error.message);
    }
    if (lockDetails) {
      createdLockModel.name = lockDetails.lockName;
      createdLockModel.alias = lockDetails.lockAlias;
      createdLockModel.macAddress = lockDetails.lockMac;
      createdLockModel.featureValue = lockDetails.featureValue;
      createdLockModel.specialValue = lockDetails.specialValue;
      createdLockModel.autoLockTime = lockDetails.autoLockTime;
      createdLockModel.firmwareRevision = lockDetails.firmwareRevision;
      createdLockModel.hasSound = lockDetails.lockSound === 1;
      createdLockModel.timezoneOffset = lockDetails.timezoneRawOffset;
      createdLockModel.buildNo = lockSlot.subSpace.space.floor.zone.buildNo;
      createdLockModel.floorNo = lockSlot.subSpace.space.floor.floorNo;
      //createdLockModel.type =
      //createdLockModel.hasResetButton = lockDetails.resetButton === 1;
      //createdLockModel.hasCardReader = lockDetails.cardReader === 1;
      //createdLockModel.hasKeyboard = lockDetails.keyboard === 1;
    }

    // SAVE MODEL TO DATABASE

    const savedLock = await RepositoryUtils.save({
      repository: lockRepository,
      entity: createdLockModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedLock };
  }
}
