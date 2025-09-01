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
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostLockDto } from './post-lock.dto';
import { Lock } from '../../entities/lock.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/services/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postLockDto: PostLockDto): Promise<any> {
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
        lockSlot = await this.getLockSlotUseCase.execute({
          id: lockSlotId,
          include: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        });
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
          `LockSlot with id ${lockSlotId} is already assigned to another Lock. ${this.request.requestId}`,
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

          externalId = response.id;
        } catch (error) {
          this.logger.warn('POST /locks', error.message);
        }
      }

      if (!externalId) {
        throw new UnprocessableEntityException(
          `Failed to initialize lock on Omnilock. ${this.request.requestId}`,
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

      // SAVE MODEL TO DATABASE

      const savedLock = await lockRepository.save(createdLockModel);

      // RESPONSE

      return savedLock;
    } catch (error) {
      throw error;
    }
  }
}
