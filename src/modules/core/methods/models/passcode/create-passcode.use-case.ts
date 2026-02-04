import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  Method,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { PostOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreatePasscodeDto } from './create-passcode.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreatePasscodeUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  async execute(
    createPasscodeDto: CreatePasscodeDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const { methodId, value } = createPasscodeDto;

    // INPUT VALIDATION

    if (!methodId) {
      throw new BadRequestException('Method ID is required.');
    }

    // GET METHOD WITH RELATIONS

    let method: Method = null;

    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [
          METHOD_ENTITY_INCLUDE_ENUM.PERMISSION,
          METHOD_ENTITY_INCLUDE_ENUM.SPACES,
          METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      method = methodResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /method/:id/passcode', error.message);
      }
      throw new NotFoundException(`Method with ID ${methodId} not found.`);
    }

    if (!method) {
      throw new NotFoundException(`Method with ID ${methodId} not found.`);
    }

    // VALIDATE METHOD TYPE

    if (method.type !== METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      throw new BadRequestException(
        'Method type must be pinCode to create a passcode.',
      );
    }

    // GET PERMISSION WITH SPACES AND SUBSPACES

    if (!method.permission) {
      throw new UnprocessableEntityException(
        'Method does not have a permission relation.',
      );
    }

    // GET LOCKSLOTS / LOCKS

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: method.spaces?.map(space => space.id) || [],
        subSpaceIds: method.subSpaces?.map(subSpace => subSpace.id) || [],
        checkLockRelation: false, // Get all lock slots, we'll validate manually
      });
      lockSlots = lockSlotResponse.data;
    } catch (error) {
      // Propagate NotFoundException and other errors to frontend
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('POST /method/:id/passcode', error.message);
      throw new UnprocessableEntityException(
        `Error getting lock slots: ${error.message}`,
      );
    }

    if (!lockSlots || lockSlots.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // Filter to only use lock slots with lock relation
    const lockSlotsWithLock = lockSlots.filter(item => item.lockId !== null);
    const lockSlotsWithoutLock = lockSlots.filter(item => item.lockId === null);

    // If there are lock slots without lock relation, throw error with details
    if (lockSlotsWithoutLock.length > 0) {
      const missingIds = lockSlotsWithoutLock.map(item => item.id).join(', ');
      throw new BadRequestException(
        `Some lock slots do not have lock relation. IDs: ${missingIds}. Please ensure all lock slots have a lock assigned before creating a passcode.`,
      );
    }

    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);
    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // GENERATE PASSCODE (same for all locks or use provided value)

    const passcode =
      value || Math.floor(1000 + Math.random() * 9000).toString();

    // CREATE PASSCODE FOR EACH LOCK SLOT

    const passcodeResults: any[] = [];

    for (const lockSlot of lockSlotsWithLock) {
      try {
        // Get full lock slot with lock relation
        const lockSlotResponse = await this.getLockSlotUseCase.execute({
          id: lockSlot.id,
          includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        });
        const fullLockSlot = lockSlotResponse.data;

        if (!fullLockSlot?.lock) {
          throw new Error('Lock slot or lock not found');
        }

        // Validate lock slot and lock
        if (
          !fullLockSlot.isActive ||
          !fullLockSlot.lock.isActive ||
          !fullLockSlot.lock.externalId
        ) {
          throw new Error(
            'Lock slot or lock is not active or does not have externalId',
          );
        }

        // Create the key
        const createdKeyModel = keyRepository.create({
          methodId: method.id,
          lockSlotId: fullLockSlot.id,
          method,
          lockSlot: fullLockSlot,
          type: method.type,
          validFrom: method.validFrom,
          validTo: method.validTo,
          attempts: 1,
        });

        const savedKey = await RepositoryUtils.save({
          repository: keyRepository,
          entity: createdKeyModel,
          operation: 'creating',
          logger: this.logger,
        });

        // Send passcode to Omnilock
        let keyResult: any = null;

        try {
          this.logger.debug(
            'POST /method/:id/passcode',
            `Sending passcode to Omnilock for lock ${fullLockSlot.lock.externalId}`,
          );

          const startDate = method.validFrom?.getTime?.();
          const endDate = method.validTo?.getTime?.();

          if (!startDate || !endDate) {
            throw new BadRequestException(
              'Start date and end date are required to create a passcode.',
            );
          }

          const omnilockResult = await this.postOmnilockPasswordUseCase.execute(
            {
              ID: fullLockSlot.lock.externalId.toString(),
              startDate: startDate.toString(),
              endDate: endDate.toString(),
              password: passcode,
            },
          );

          this.logger.debug(
            'POST /method/:id/passcode',
            `Omnilock result: ${JSON.stringify(omnilockResult)}`,
          );

          if (omnilockResult.data?.keyboardPwdId) {
            keyResult = {
              isRecorded: true,
              value: passcode,
              raw: omnilockResult,
              error: null,
            };
            passcodeResults.push({
              lockSlotId: fullLockSlot.id,
              isRecorded: true,
              value: passcode,
              error: null,
            });
          } else {
            this.logger.error(
              'POST /method/:id/passcode',
              'Omnilock error sending passcode to lock',
              JSON.stringify(omnilockResult),
            );
            keyResult = {
              isRecorded: false,
              value: passcode,
              raw: omnilockResult,
              error: 'Omnilock did not return keyboardPwdId',
            };
            passcodeResults.push({
              lockSlotId: fullLockSlot.id,
              isRecorded: false,
              value: passcode,
              error: 'Omnilock did not return keyboardPwdId',
            });
          }
        } catch (error) {
          this.logger.warn(
            'POST /method/:id/passcode',
            `Error sending passcode to Omnilock: ${error.message}`,
          );
          keyResult = {
            isRecorded: false,
            value: passcode,
            raw: error,
            error: error.message,
          };
          passcodeResults.push({
            lockSlotId: fullLockSlot.id,
            isRecorded: false,
            value: passcode,
            error: error.message,
          });
        }

        // Update key with result
        if (keyResult) {
          savedKey.value = keyResult.value;
          savedKey.isRecorded = keyResult.isRecorded;
          if (keyResult.isRecorded) {
            savedKey.recordedAt = new Date();
          }
          savedKey.raw = keyResult.raw;
          savedKey.error = keyResult.error;
          if (keyResult.raw?.data?.keyboardPwdId) {
            savedKey.externalId = keyResult.raw.data.keyboardPwdId.toString();
          }
          await RepositoryUtils.save({
            repository: keyRepository,
            entity: savedKey,
            operation: 'updating',
            logger: this.logger,
          });
        }
      } catch (error) {
        this.logger.warn(
          'POST /method/:id/passcode',
          `Error creating key for lockSlot ${lockSlot.id}: ${error.message}`,
        );
        passcodeResults.push({
          lockSlotId: lockSlot.id,
          isRecorded: false,
          value: null,
          error: error.message,
        });
      }
    }

    // SAVE KEY RESULT (optional - store summary of results)

    const keyResult = JSON.stringify({
      passcode,
      results: passcodeResults,
    });

    method.keyResult = keyResult;
    const savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: method,
      operation: 'updating',
      logger: this.logger,
    });

    // QUERY TO GET THE UPDATED METHOD

    const response = await this.getMethodUseCase.execute({
      id: savedMethod.id,
      includeRelations: [
        METHOD_ENTITY_INCLUDE_ENUM.CREATED_BY,
        METHOD_ENTITY_INCLUDE_ENUM.PERMISSION,
        METHOD_ENTITY_INCLUDE_ENUM.KEYS,
        METHOD_ENTITY_INCLUDE_ENUM.SPACES,
        METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
      ],
    });

    const updatedMethod = response.data;
    if (!updatedMethod) {
      throw new UnprocessableEntityException(
        `Method updated with id ${savedMethod.id} not found.`,
      );
    }

    // RESPONSE

    return { data: updatedMethod };
  }
}
