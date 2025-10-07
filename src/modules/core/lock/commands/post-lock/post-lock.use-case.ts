import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { PostLockDto } from './post-lock.dto';
import { Lock } from '../../entities/lock.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/integration/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integration/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
    private readonly getOmnilockLockDetailUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  async execute(postLockDto: PostLockDto): Promise<{ data: Lock }> {
    try {
      // INPUT DESTRUCTURE

      const {
        lockSlotId,
        data,
        shouldOverride = false,
        manualExternalId,
      } = postLockDto;

      // INPUT VALIDATION

      if (!lockSlotId || (!data && !manualExternalId)) {
        throw new BadRequestException(
          'Missing required fields. Please provide lockSlotId and data.',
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
        console.log(lockSlot);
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

      // DECODE DATA

      let decodedData: any = null;

      // POST OMNILLOCK LOCK INITIALIZE

      let externalId = null;

      if (manualExternalId) {
        externalId = manualExternalId;
      } else {
        try {
          const response = await this.postOmnilockLockInitializeUseCase.execute(
            {
              data,
              alias: lockSlot.name,
            },
          );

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

      const createdLockModel = lockRepository.create(postLockDto);

      createdLockModel.lockSlot = lockSlot;
      createdLockModel.externalId = externalId;
      // All decoded data is stored in the lock. Or call the omnilock lock details.

      let lockDetails: any = null;

      try {
        const response = await this.getOmnilockLockDetailUseCase.execute({
          ID: externalId,
        });
        lockDetails = response;
        console.log(response);
      } catch (error) {
        this.logger.warn('POST /locks', error.message);
      }

      if (lockDetails) {
        createdLockModel.featureValue = lockDetails.featureValue;
        createdLockModel.specialValue = lockDetails.specialValue;
        createdLockModel.autoLockTime = lockDetails.autoLockTime;
        createdLockModel.firmwareRevision = lockDetails.firmwareRevision;
        createdLockModel.name = lockDetails.lockName;
        createdLockModel.macAddress = lockDetails.lockMac;
        createdLockModel.hasSound = lockDetails.lockSound === 1;
        createdLockModel.timezoneOffset = lockDetails.timezoneRawOffset;
        createdLockModel.buildNo = lockSlot.subSpace.space.floor.zone.buildNo;
        createdLockModel.floorNo = lockSlot.subSpace.space.floor.floorNo;
        //createdLockModel.type =
      }

      // SAVE MODEL TO DATABASE

      const savedLock = await lockRepository.save(createdLockModel);

      // RESPONSE

      return { data: savedLock };
    } catch (error) {
      throw error;
    }
  }
}
